import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateMediaData {
  userId: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  metadata?: any;
}

@Injectable()
export class MediaRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateMediaData) {
    const { userId, ...mediaData } = data;
    return await this.prisma.media.create({
      data: {
        ...mediaData,
        user: {
          connect: { id: userId },
        },
      },
    });
  }

  async findManyByUserId(userId: string, skip: number, take: number) {
    return await this.prisma.media.findMany({
      where: { userId },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async countByUserId(userId: string): Promise<number> {
    return await this.prisma.media.count({
      where: { userId },
    });
  }

  async findById(mediaId: string) {
    return await this.prisma.media.findUnique({
      where: { id: mediaId },
    });
  }

  async delete(mediaId: string) {
    return await this.prisma.media.delete({
      where: { id: mediaId },
    });
  }

  async bulkCreate(mediaData: CreateMediaData[]) {
    return await this.prisma.media.createMany({
      data: mediaData.map((data) => ({
        ...data,
        userId: data.userId,
      })),
    });
  }
}
