import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAnalyticsDto, GetAnalyticsQueryDto } from './dto/analytics.dto';
import {
  AnalyticsRepository,
  CreateAnalyticsData,
  AnalyticsQueryData,
} from '../repositories/analytics.repository';
import { PostsRepository } from '../repositories/posts.repository';
import { AccountsRepository } from '../repositories/accounts.repository';
import { ScheduledPostsRepository } from '../repositories/scheduled-posts.repository';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly analyticsRepository: AnalyticsRepository,
    private readonly postsRepository: PostsRepository,
    private readonly accountsRepository: AccountsRepository,
    private readonly scheduledPostsRepository: ScheduledPostsRepository,
  ) {}

  async createAnalyticsRecord(createAnalyticsDto: CreateAnalyticsDto) {
    const createData: CreateAnalyticsData = {
      ...createAnalyticsDto,
      dateRange: createAnalyticsDto.dateRange
        ? {
            from: new Date(createAnalyticsDto.dateRange.from),
            to: new Date(createAnalyticsDto.dateRange.to),
          }
        : null,
    };

    return this.analyticsRepository.create(createData);
  }

  async getDashboardAnalytics(userId: string) {
    // Get user's posts count
    const totalPosts = await this.postsRepository.countByUserId(userId);

    // Get published posts count
    const publishedPosts = await this.postsRepository.countByStatus(
      userId,
      'PUBLISHED',
    );

    // Get scheduled posts count
    const scheduledPosts =
      await this.scheduledPostsRepository.countByUserIdAndStatus(userId, [
        'PENDING',
        'PROCESSING',
      ]);

    // Get connected accounts count
    const connectedAccounts =
      await this.accountsRepository.countActiveByUserId(userId);

    // Get recent analytics data
    const recentAnalytics = await this.analyticsRepository.findRecentByUserId(
      userId,
      50,
    );

    // Calculate engagement metrics
    const engagementMetrics = this.calculateEngagementMetrics(recentAnalytics);

    return {
      summary: {
        totalPosts,
        publishedPosts,
        scheduledPosts,
        connectedAccounts,
      },
      recentAnalytics,
      engagementMetrics,
    };
  }

  async getPostAnalytics(userId: string, postId: string) {
    // Verify post belongs to user
    const post = await this.postsRepository.findByIdSimple(postId);

    if (!post || post.userId !== userId) {
      throw new NotFoundException('Post not found');
    }

    const analytics = await this.analyticsRepository.findByPostId(postId);

    return {
      postId,
      analytics,
      summary: this.calculatePostSummary(analytics),
    };
  }

  async getAccountAnalytics(userId: string, accountId: string) {
    // Verify account belongs to user
    const account = await this.accountsRepository.findById(accountId);

    if (!account || account.userId !== userId) {
      throw new NotFoundException('Account not found');
    }

    const analytics = await this.analyticsRepository.findByAccountId(
      accountId,
      100,
    );

    return {
      accountId,
      platform: account.platform,
      analytics,
      summary: this.calculateAccountSummary(analytics),
    };
  }

  async getEngagementTrends(userId: string, query: GetAnalyticsQueryDto) {
    const queryData: AnalyticsQueryData = {
      userId,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
      platform: query.platform,
      postId: query.postId,
      accountId: query.accountId,
    };

    const analytics = await this.analyticsRepository.findByQuery(queryData);

    return {
      trends: this.calculateTrends(analytics),
      summary: this.calculateEngagementMetrics(analytics),
    };
  }

  private calculateEngagementMetrics(analytics: any[]) {
    if (analytics.length === 0) return null;

    const totals = analytics.reduce(
      (acc, record) => {
        const metrics = record.metrics || {};
        return {
          likes: acc.likes + (metrics.likes || 0),
          shares: acc.shares + (metrics.shares || 0),
          comments: acc.comments + (metrics.comments || 0),
          views: acc.views + (metrics.views || 0),
          clicks: acc.clicks + (metrics.clicks || 0),
        };
      },
      { likes: 0, shares: 0, comments: 0, views: 0, clicks: 0 },
    );

    const engagementRate =
      totals.views > 0
        ? ((totals.likes + totals.shares + totals.comments) / totals.views) *
          100
        : 0;

    return {
      ...totals,
      engagementRate: Math.round(engagementRate * 100) / 100,
      totalRecords: analytics.length,
    };
  }

  private calculatePostSummary(analytics: any[]) {
    return this.calculateEngagementMetrics(analytics);
  }

  private calculateAccountSummary(analytics: any[]) {
    return this.calculateEngagementMetrics(analytics);
  }

  private calculateTrends(analytics: any[]) {
    // Group analytics by date
    const dailyMetrics = analytics.reduce((acc, record) => {
      const date = record.collectedAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { likes: 0, shares: 0, comments: 0, views: 0, clicks: 0 };
      }

      const metrics = record.metrics || {};
      acc[date].likes += metrics.likes || 0;
      acc[date].shares += metrics.shares || 0;
      acc[date].comments += metrics.comments || 0;
      acc[date].views += metrics.views || 0;
      acc[date].clicks += metrics.clicks || 0;

      return acc;
    }, {});

    return Object.entries(dailyMetrics).map(([date, metrics]) => ({
      date,
      ...(metrics as any),
    }));
  }
}
