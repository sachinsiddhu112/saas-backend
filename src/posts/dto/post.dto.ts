import {
  IsString,
  IsOptional,
  IsEnum,
  IsArray,
  IsDateString,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum PostType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  LINK = 'LINK',
}

export enum PostStatus {
  DRAFT = 'DRAFT',
  SCHEDULED = 'SCHEDULED',
  PUBLISHED = 'PUBLISHED',
  FAILED = 'FAILED',
}
export class CreatePostDto {
  @ApiPropertyOptional({
    description: 'Post title',
    example: 'My Amazing Post',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    description: 'Post content',
    example: 'This is the content of my amazing post! #socialmedia',
  })
  @IsNotEmpty()
  @IsString()
  content: string;

  @ApiPropertyOptional({
    description: 'Array of media URLs to attach to the post',
    example: [
      'https://example.com/image1.jpg',
      'https://example.com/image2.jpg',
    ],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mediaUrls?: string[];

  @ApiPropertyOptional({
    description: 'Type of the post',
    enum: PostType,
    example: PostType.TEXT,
  })
  @IsOptional()
  @IsEnum(PostType)
  postType?: PostType;

  @ApiPropertyOptional({
    description: 'Scheduled publish date and time (ISO 8601 format)',
    example: '2024-12-31T23:59:59.000Z',
  })
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @ApiPropertyOptional({
    description: 'Platform-specific data and settings',
    example: {
      twitter: { replySettings: 'everyone' },
      facebook: { targetAudience: 'public' },
    },
  })
  @IsOptional()
  platformSpecificData?: any;
}

export class UpdatePostDto {
  @ApiPropertyOptional({
    description: 'Post title',
    example: 'Updated Post Title',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    description: 'Post content',
    example: 'Updated content for my post! #updated',
  })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({
    description: 'Array of media URLs to attach to the post',
    example: ['https://example.com/new-image.jpg'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mediaUrls?: string[];

  @ApiPropertyOptional({
    description: 'Type of the post',
    enum: PostType,
    example: PostType.IMAGE,
  })
  @IsOptional()
  @IsEnum(PostType)
  postType?: PostType;

  @ApiPropertyOptional({
    description: 'Status of the post',
    enum: PostStatus,
    example: PostStatus.PUBLISHED,
  })
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @ApiPropertyOptional({
    description: 'Scheduled publish date and time (ISO 8601 format)',
    example: '2024-12-31T23:59:59.000Z',
  })
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @ApiPropertyOptional({
    description: 'Platform-specific data and settings',
    example: {
      twitter: { replySettings: 'followers' },
      facebook: { targetAudience: 'friends' },
    },
  })
  @IsOptional()
  platformSpecificData?: any;
}

export class SchedulePostDto {
  @ApiProperty({
    description: 'ID of the post to schedule',
    example: '60f7b3b3b3b3b3b3b3b3b3b3',
  })
  @IsNotEmpty()
  @IsString()
  postId: string;

  @ApiProperty({
    description: 'Array of platform account IDs to publish to',
    example: ['60f7b3b3b3b3b3b3b3b3b3b1', '60f7b3b3b3b3b3b3b3b3b3b2'],
    type: [String],
  })
  @IsNotEmpty()
  @IsArray()
  @IsString({ each: true })
  platformAccountIds: string[];

  @ApiPropertyOptional({
    description:
      'Scheduled publish date and time (ISO 8601 format). If not provided, will be scheduled for immediate publishing.',
    example: '2024-12-31T23:59:59.000Z',
  })
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;
}
