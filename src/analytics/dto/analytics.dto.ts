import {
  IsString,
  IsOptional,
  IsObject,
  IsDateString,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum Platform {
  TWITTER = 'TWITTER',
  INSTAGRAM = 'INSTAGRAM',
  FACEBOOK = 'FACEBOOK',
  LINKEDIN = 'LINKEDIN',
  TIKTOK = 'TIKTOK',
  YOUTUBE = 'YOUTUBE',
}

export class CreateAnalyticsDto {
  @ApiPropertyOptional({
    description: 'ID of the post being tracked',
    example: '60f7b3b3b3b3b3b3b3b3b3b3',
  })
  @IsOptional()
  @IsString()
  postId?: string;

  @ApiPropertyOptional({
    description: 'ID of the platform account',
    example: '60f7b3b3b3b3b3b3b3b3b3b1',
  })
  @IsOptional()
  @IsString()
  platformAccountId?: string;

  @ApiProperty({
    description: 'Social media platform',
    enum: Platform,
    example: Platform.TWITTER,
  })
  @IsEnum(Platform)
  platform: Platform;

  @ApiProperty({
    description: 'Analytics metrics data',
    example: {
      impressions: 1500,
      engagements: 75,
      clicks: 25,
      shares: 10,
      comments: 8,
      likes: 42,
      reachRate: 0.85,
      engagementRate: 0.05,
    },
  })
  @IsObject()
  metrics: any;

  @ApiPropertyOptional({
    description: 'Date range for the analytics data',
    example: {
      from: '2024-01-01T00:00:00.000Z',
      to: '2024-01-31T23:59:59.000Z',
    },
  })
  @IsOptional()
  @IsObject()
  dateRange?: {
    from: string;
    to: string;
  };
}

export class GetAnalyticsQueryDto {
  @ApiPropertyOptional({
    description: 'Start date for analytics query (ISO 8601 format)',
    example: '2024-01-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'End date for analytics query (ISO 8601 format)',
    example: '2024-01-31T23:59:59.000Z',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Filter by specific platform',
    enum: Platform,
    example: Platform.TWITTER,
  })
  @IsOptional()
  @IsEnum(Platform)
  platform?: Platform;

  @ApiPropertyOptional({
    description: 'Filter by specific post ID',
    example: '60f7b3b3b3b3b3b3b3b3b3b3',
  })
  @IsOptional()
  @IsString()
  postId?: string;

  @ApiPropertyOptional({
    description: 'Filter by specific account ID',
    example: '60f7b3b3b3b3b3b3b3b3b3b1',
  })
  @IsOptional()
  @IsString()
  accountId?: string;
}
