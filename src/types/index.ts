// Core Types and Interfaces for the Social Media Platform

import { Request } from 'express';

// Type aliases to match Prisma generated types
export type PostStatus = 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'FAILED';
export type ScheduledPostStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED';
export type Platform =
  | 'TWITTER'
  | 'INSTAGRAM'
  | 'FACEBOOK'
  | 'LINKEDIN'
  | 'TIKTOK'
  | 'YOUTUBE';

// Authentication Types
export interface AuthenticatedUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  timezone?: string;
  profilePictureUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserResponse {
  id: string;
  email: string;
  username?: string;
  firstName?: string | null;
  lastName?: string | null;
  createdAt: Date;
  updatedAt?: Date;
}

export interface AuthRequest extends Request {
  user: AuthenticatedUser;
  cookies: {
    refreshToken?: string;
    [key: string]: string | undefined;
  };
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
  };
  accessToken: string;
  refreshToken: string;
}

export interface TokenRefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export interface LogoutResponse {
  message: string;
}

// Post Types
export interface PostResponse {
  id: string;
  title: string | null;
  content: string | null;
  mediaUrls: string[];
  platformSpecificData: unknown;
  status: PostStatus;
  engagementMetrics: unknown;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  user?: UserResponse;
  scheduledPosts?: ScheduledPostResponse[];
}

export interface PostsListResponse {
  posts: PostResponse[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface ScheduledPostResponse {
  id: string;
  postId: string;
  scheduledAt: Date;
  status: ScheduledPostStatus;
  platformAccountId: string;
  platformPostId?: string | null;
  errorMessage?: string | null;
  retryCount: number;
  createdAt: Date;
  updatedAt: Date;
  platformAccount?: {
    id: string;
    platform: Platform;
    accountName: string;
  };
}

// Account Types
export interface PlatformAccount {
  id: string;
  platform: string;
  accountName: string;
  accountHandle: string;
  isActive: boolean;
  connectedAt: Date;
  updatedAt: Date;
  tokenExpiresAt?: Date;
}

export interface AccountMetrics {
  accountId: string;
  platform: string;
  followers: number;
  totalPosts: number;
  totalEngagement: number;
  averageEngagement: number;
  lastUpdated: Date;
}

export interface TokenRefreshRequest {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: string;
}

export interface TokenRefreshResult {
  id: string;
  platform: string;
  tokenUpdated: boolean;
  expiresAt?: Date;
}

// Media Types
export interface MediaFile {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  metadata?: Record<string, unknown>;
  uploadedAt: Date;
}

export interface MediaListResponse {
  media: MediaFile[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface BulkUploadResponse {
  uploaded: MediaFile[];
  totalUploaded: number;
}

export interface DeleteResponse {
  message: string;
}

// Analytics Types
export interface PostAnalytics {
  postId: string;
  impressions: number;
  engagements: number;
  clicks: number;
  shares: number;
  comments: number;
  likes: number;
  reachRate: number;
  engagementRate: number;
  platformBreakdown: PlatformMetrics[];
  timeSeriesData: TimeSeriesPoint[];
}

export interface PlatformMetrics {
  platform: string;
  impressions: number;
  engagements: number;
}

export interface TimeSeriesPoint {
  timestamp: Date;
  engagements: number;
  impressions: number;
}

export interface AccountAnalytics {
  accountId: string;
  platform: string;
  followers: number;
  totalPosts: number;
  totalEngagement: number;
  averageEngagement: number;
  engagementRate: number;
  growth: {
    followers: number;
    posts: number;
    engagement: number;
  };
  topPosts: TopPost[];
}

export interface TopPost {
  postId: string;
  content: string;
  engagement: number;
  publishedAt: Date;
}

export interface DashboardAnalytics {
  overview: {
    totalPosts: number;
    totalEngagement: number;
    averageEngagement: number;
    topPerformingPost: TopPost;
  };
  platforms: PlatformSummary[];
  recentActivity: RecentActivity[];
}

export interface PlatformSummary {
  platform: string;
  posts: number;
  engagement: number;
  growth: number;
}

export interface RecentActivity {
  postId: string;
  content: string;
  engagement: number;
  publishedAt: Date;
}

export interface EngagementTrends {
  trends: TrendPeriod[];
  summary: {
    totalPosts: number;
    averageEngagement: number;
    bestPerformingPeriod: string;
    worstPerformingPeriod: string;
  };
}

export interface TrendPeriod {
  period: string;
  totalEngagement: number;
  totalImpressions: number;
  engagementRate: number;
  postCount: number;
}

export interface AnalyticsRecord {
  id: string;
  postId?: string;
  platform: string;
  impressions: number;
  engagements: number;
  createdAt: Date;
}

// Query Types
export interface PaginationQuery {
  page?: string;
  limit?: string;
}

export interface AnalyticsQuery {
  startDate?: string;
  endDate?: string;
  platform?: string;
  groupBy?: 'day' | 'week' | 'month';
}

// Error Types
export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
  timestamp: string;
  path: string;
}

// Validation Types
export interface ValidationError {
  property: string;
  constraints: Record<string, string>;
}

// Platform Specific Types
export interface PlatformSpecificData {
  twitter?: {
    replySettings?: 'everyone' | 'followers' | 'mentions';
    attachmentUrl?: string;
  };
  facebook?: {
    targetAudience?: 'public' | 'friends' | 'custom';
    scheduleEndTime?: Date;
  };
  instagram?: {
    altText?: string;
    location?: string;
  };
  linkedin?: {
    visibility?: 'public' | 'connections' | 'logged-in';
  };
  tiktok?: {
    duetEnabled?: boolean;
    commentEnabled?: boolean;
  };
  youtube?: {
    privacy?: 'public' | 'unlisted' | 'private';
    categoryId?: string;
  };
}

// Service Response Types
export interface ServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  statusCode?: number;
}

// Background Job Types
export interface JobData {
  userId: string;
  postId: string;
  platformAccountIds: string[];
  scheduledFor: Date;
  content: string;
  mediaUrls?: string[];
  platformSpecificData?: PlatformSpecificData;
}

export interface JobResult {
  success: boolean;
  publishedPosts: PublishedPost[];
  errors: JobError[];
}

export interface PublishedPost {
  platformAccountId: string;
  platform: string;
  externalPostId: string;
  publishedAt: Date;
}

export interface JobError {
  platformAccountId: string;
  platform: string;
  error: string;
  code?: string;
}
