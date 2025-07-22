import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Platform } from '@prisma/client';

export interface CreateAnalyticsData {
  postId?: string;
  platformAccountId?: string;
  platform: Platform;
  metrics: any;
  dateRange?: any;
}

export interface AnalyticsQueryData {
  userId?: string;
  startDate?: Date;
  endDate?: Date;
  platform?: string;
  postId?: string;
  accountId?: string;
}

@Injectable()
export class AnalyticsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateAnalyticsData) {
    return await this.prisma.analytics.create({
      data,
    });
  }

  async findByPlatformAccountId(platformAccountId: string, limit = 30) {
    return await this.prisma.analytics.findMany({
      where: { platformAccountId },
      orderBy: { collectedAt: 'desc' },
      take: limit,
    });
  }

  async findByPostId(postId: string) {
    return await this.prisma.analytics.findMany({
      where: { postId },
      orderBy: { collectedAt: 'desc' },
    });
  }

  async findByUserIdWithTimeRange(
    userId: string,
    startDate?: Date,
    endDate?: Date,
  ) {
    return await this.prisma.analytics.findMany({
      where: {
        platformAccountId: {
          in: await this.getUserPlatformAccountIds(userId),
        },
        collectedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { collectedAt: 'desc' },
    });
  }

  async getDashboardAnalytics(userId: string) {
    const platformAccountIds = await this.getUserPlatformAccountIds(userId);

    return await this.prisma.analytics.findMany({
      where: {
        platformAccountId: {
          in: platformAccountIds,
        },
      },
      orderBy: { collectedAt: 'desc' },
      take: 100,
    });
  }

  private async getUserPlatformAccountIds(userId: string): Promise<string[]> {
    const accounts = await this.prisma.socialMediaAccount.findMany({
      where: { userId },
      select: { id: true },
    });

    return accounts.map((account) => account.id);
  }

  async getEngagementTrends(userId: string, startDate?: Date, endDate?: Date) {
    const platformAccountIds = await this.getUserPlatformAccountIds(userId);

    return await this.prisma.analytics.findMany({
      where: {
        platformAccountId: {
          in: platformAccountIds,
        },
        collectedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { collectedAt: 'asc' },
    });
  }

  async findRecentByUserId(userId: string, limit: number) {
    const platformAccountIds = await this.getUserPlatformAccountIds(userId);

    return await this.prisma.analytics.findMany({
      where: {
        OR: [
          {
            postId: {
              in: await this.getUserPostIds(userId),
            },
          },
          {
            platformAccountId: {
              in: platformAccountIds,
            },
          },
        ],
      },
      orderBy: { collectedAt: 'desc' },
      take: limit,
    });
  }

  async findByAccountId(accountId: string, limit: number) {
    return await this.prisma.analytics.findMany({
      where: { platformAccountId: accountId },
      orderBy: { collectedAt: 'desc' },
      take: limit,
    });
  }

  async findByQuery(query: AnalyticsQueryData) {
    const whereClause: any = {};

    if (query.userId) {
      whereClause.OR = [
        {
          postId: {
            in: await this.getUserPostIds(query.userId),
          },
        },
        {
          platformAccountId: {
            in: await this.getUserPlatformAccountIds(query.userId),
          },
        },
      ];
    }

    if (query.startDate && query.endDate) {
      whereClause.collectedAt = {
        gte: query.startDate,
        lte: query.endDate,
      };
    }

    if (query.platform) {
      whereClause.platform = query.platform;
    }

    if (query.postId) {
      whereClause.postId = query.postId;
    }

    if (query.accountId) {
      whereClause.platformAccountId = query.accountId;
    }

    return await this.prisma.analytics.findMany({
      where: whereClause,
      orderBy: { collectedAt: 'asc' },
    });
  }

  private async getUserPostIds(userId: string): Promise<string[]> {
    const posts = await this.prisma.post.findMany({
      where: { userId },
      select: { id: true },
    });
    return posts.map((post) => post.id);
  }
}
