import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Response DTOs for proper typing and documentation
export class UserResponseDto {
  @ApiProperty({ description: 'User ID' })
  id: string;

  @ApiProperty({ description: 'User email' })
  email: string;

  @ApiPropertyOptional({ description: 'First name' })
  firstName?: string | null;

  @ApiPropertyOptional({ description: 'Last name' })
  lastName?: string | null;

  @ApiPropertyOptional({ description: 'Profile picture URL' })
  profilePictureUrl?: string | null;

  @ApiProperty({ description: 'Account creation date' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt: Date;
}

export class LoginResponseDto {
  @ApiProperty({ type: UserResponseDto })
  user: UserResponseDto;

  @ApiProperty({ description: 'JWT access token' })
  accessToken: string;
}

export class TokenRefreshResponseDto {
  @ApiProperty({ description: 'New JWT access token' })
  accessToken: string;
}

export class LogoutResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;
}

export class PostResponseDto {
  @ApiProperty({ description: 'Post ID' })
  id: string;

  @ApiPropertyOptional({ description: 'Post title' })
  title?: string | null;

  @ApiProperty({ description: 'Post content' })
  content: string;

  @ApiProperty({ description: 'Post status' })
  status: string;

  @ApiProperty({ description: 'Post type' })
  postType: string;

  @ApiPropertyOptional({ description: 'Scheduled publish date' })
  scheduledAt?: Date | null;

  @ApiPropertyOptional({ description: 'Actual publish date' })
  publishedAt?: Date | null;

  @ApiPropertyOptional({ description: 'Media URLs', type: [String] })
  mediaUrls?: string[] | null;

  @ApiPropertyOptional({ description: 'Platform-specific data' })
  platformSpecificData?: Record<string, unknown> | null;

  @ApiProperty({ description: 'Creation date' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt: Date;
}

export class PaginationDto {
  @ApiProperty({ description: 'Current page number' })
  currentPage: number;

  @ApiProperty({ description: 'Total number of pages' })
  totalPages: number;

  @ApiProperty({ description: 'Total number of items' })
  totalItems: number;

  @ApiProperty({ description: 'Number of items per page' })
  itemsPerPage: number;
}

export class PostsListResponseDto {
  @ApiProperty({ type: [PostResponseDto] })
  posts: PostResponseDto[];

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;
}

export class ScheduledPostResponseDto {
  @ApiProperty({ description: 'Scheduled post ID' })
  id: string;

  @ApiProperty({ description: 'Original post ID' })
  postId: string;

  @ApiProperty({ description: 'Scheduled publish date' })
  scheduledFor: Date;

  @ApiProperty({ description: 'Scheduling status' })
  status: string;

  @ApiProperty({ description: 'Platform account IDs', type: [String] })
  platformAccountIds: string[];

  @ApiProperty({ description: 'Creation date' })
  createdAt: Date;
}

export class MediaFileResponseDto {
  @ApiProperty({ description: 'Media file ID' })
  id: string;

  @ApiProperty({ description: 'File name' })
  filename: string;

  @ApiProperty({ description: 'Original file name' })
  originalName: string;

  @ApiProperty({ description: 'MIME type' })
  mimeType: string;

  @ApiProperty({ description: 'File size in bytes' })
  size: number;

  @ApiProperty({ description: 'File URL' })
  url: string;

  @ApiPropertyOptional({ description: 'File metadata' })
  metadata?: Record<string, unknown> | null;

  @ApiProperty({ description: 'Upload date' })
  uploadedAt: Date;
}

export class MediaListResponseDto {
  @ApiProperty({ type: [MediaFileResponseDto] })
  media: MediaFileResponseDto[];

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;
}

export class BulkUploadResponseDto {
  @ApiProperty({ type: [MediaFileResponseDto] })
  uploaded: MediaFileResponseDto[];

  @ApiProperty({ description: 'Total number of uploaded files' })
  totalUploaded: number;
}

export class DeleteResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;
}

export class PlatformAccountResponseDto {
  @ApiProperty({ description: 'Account ID' })
  id: string;

  @ApiProperty({ description: 'Platform name' })
  platform: string;

  @ApiProperty({ description: 'Account display name' })
  accountName: string;

  @ApiProperty({ description: 'Account handle/username' })
  accountHandle: string;

  @ApiProperty({ description: 'Whether account is active' })
  isActive: boolean;

  @ApiProperty({ description: 'Connection date' })
  connectedAt: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt: Date;

  @ApiPropertyOptional({ description: 'Token expiry date' })
  tokenExpiresAt?: Date | null;
}

export class AccountMetricsDto {
  @ApiProperty({ description: 'Account ID' })
  accountId: string;

  @ApiProperty({ description: 'Platform name' })
  platform: string;

  @ApiProperty({ description: 'Number of followers' })
  followers: number;

  @ApiProperty({ description: 'Total posts count' })
  totalPosts: number;

  @ApiProperty({ description: 'Total engagement' })
  totalEngagement: number;

  @ApiProperty({ description: 'Average engagement' })
  averageEngagement: number;

  @ApiProperty({ description: 'Last metrics update' })
  lastUpdated: Date;
}

export class PostAnalyticsDto {
  @ApiProperty({ description: 'Post ID' })
  postId: string;

  @ApiProperty({ description: 'Total impressions' })
  impressions: number;

  @ApiProperty({ description: 'Total engagements' })
  engagements: number;

  @ApiProperty({ description: 'Total clicks' })
  clicks: number;

  @ApiProperty({ description: 'Total shares' })
  shares: number;

  @ApiProperty({ description: 'Total comments' })
  comments: number;

  @ApiProperty({ description: 'Total likes' })
  likes: number;

  @ApiProperty({ description: 'Reach rate' })
  reachRate: number;

  @ApiProperty({ description: 'Engagement rate' })
  engagementRate: number;
}
