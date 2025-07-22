import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { UploadMediaDto } from './dto/media.dto';
import {
  MediaRepository,
  CreateMediaData,
} from '../repositories/media.repository';
import * as AWS from 'aws-sdk';
import * as sharp from 'sharp';
import * as path from 'path';

@Injectable()
export class MediaService {
  private s3: AWS.S3;

  constructor(private readonly mediaRepository: MediaRepository) {
    this.s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION,
    });
  }

  async uploadFile(userId: string, file: Express.Multer.File) {
    try {
      // Validate file type
      const allowedMimeTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'video/mp4',
        'video/avi',
        'video/mov',
        'video/wmv',
      ];

      if (!allowedMimeTypes.includes(file.mimetype)) {
        throw new BadRequestException('File type not supported');
      }

      // Generate unique filename
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 15);
      const extension = path.extname(file.originalname);
      const filename = `${userId}/${timestamp}-${randomString}${extension}`;

      let processedBuffer = file.buffer;
      let thumbnailUrl: string | undefined;

      // Process image files
      if (file.mimetype.startsWith('image/')) {
        // Optimize image
        processedBuffer = await sharp(file.buffer)
          .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true })
          .jpeg({ quality: 85 })
          .toBuffer();

        // Generate thumbnail
        const thumbnailBuffer = await sharp(file.buffer)
          .resize(300, 300, { fit: 'cover' })
          .jpeg({ quality: 80 })
          .toBuffer();

        const thumbnailFilename = `${userId}/thumbnails/${timestamp}-${randomString}-thumb.jpg`;

        // Upload thumbnail to S3
        await this.s3
          .upload({
            Bucket: process.env.AWS_S3_BUCKET!,
            Key: thumbnailFilename,
            Body: thumbnailBuffer,
            ContentType: 'image/jpeg',
            ACL: 'public-read',
          })
          .promise();

        thumbnailUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${thumbnailFilename}`;
      }

      // Upload main file to S3
      const uploadResult = await this.s3
        .upload({
          Bucket: process.env.AWS_S3_BUCKET!,
          Key: filename,
          Body: processedBuffer,
          ContentType: file.mimetype,
          ACL: 'public-read',
        })
        .promise();

      // Save media record to database
      const createData: CreateMediaData = {
        userId,
        filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: processedBuffer.length,
        url: uploadResult.Location,
        thumbnailUrl,
        metadata: {
          originalSize: file.size,
          processedSize: processedBuffer.length,
          uploadedAt: new Date(),
        },
      };

      return this.mediaRepository.create(createData);
    } catch (error) {
      throw new BadRequestException('Failed to upload file');
    }
  }

  async getAllMedia(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [media, total] = await Promise.all([
      this.mediaRepository.findManyByUserId(userId, skip, limit),
      this.mediaRepository.countByUserId(userId),
    ]);

    return {
      media,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit,
      },
    };
  }

  async getMediaById(userId: string, mediaId: string) {
    const media = await this.mediaRepository.findById(mediaId);

    if (!media) {
      throw new NotFoundException('Media not found');
    }

    if (media.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return media;
  }

  async deleteMedia(userId: string, mediaId: string) {
    const media = await this.mediaRepository.findById(mediaId);

    if (!media) {
      throw new NotFoundException('Media not found');
    }

    if (media.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    try {
      // Delete from S3
      await this.s3
        .deleteObject({
          Bucket: process.env.AWS_S3_BUCKET!,
          Key: media.filename,
        })
        .promise();

      // Delete thumbnail if exists
      if (media.thumbnailUrl) {
        const thumbnailKey = media.filename.replace(
          path.basename(media.filename),
          `thumbnails/${path.basename(media.filename).replace(path.extname(media.filename), '-thumb.jpg')}`,
        );
        await this.s3
          .deleteObject({
            Bucket: process.env.AWS_S3_BUCKET!,
            Key: thumbnailKey,
          })
          .promise();
      }

      // Delete from database
      await this.mediaRepository.delete(mediaId);

      return { message: 'Media deleted successfully' };
    } catch (error) {
      throw new BadRequestException('Failed to delete media');
    }
  }

  async bulkUpload(userId: string, files: Express.Multer.File[]) {
    const uploadPromises = files.map((file) => this.uploadFile(userId, file));
    const results = await Promise.allSettled(uploadPromises);

    const successful: any[] = [];
    const failed: any[] = [];

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        successful.push(result.value);
      } else {
        failed.push({
          filename: files[index].originalname,
          error: result.reason.message,
        });
      }
    });

    return {
      successful,
      failed,
      summary: {
        total: files.length,
        successful: successful.length,
        failed: failed.length,
      },
    };
  }
}
