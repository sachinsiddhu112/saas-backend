import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface AccountSelectFields {
  id: boolean;
  platform: boolean;
  accountName: boolean;
  accountHandle: boolean;
  isActive: boolean;
  connectedAt: boolean;
  lastSyncAt: boolean;
  accountMetadata: boolean;
  userId?: boolean;
  accessToken?: boolean;
  refreshToken?: boolean;
  tokenExpiresAt?: boolean;
}

export interface CreateAccountData {
  userId: string;
  platform: string;
  accountName: string;
  accountHandle: string;
  accessToken: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;
  accountMetadata?: any;
}

export interface UpdateAccountData {
  accountName?: string;
  accessToken?: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;
  isActive?: boolean;
  accountMetadata?: any;
  lastSyncAt?: Date;
}

@Injectable()
export class AccountsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findManyByUserId(userId: string, select?: AccountSelectFields) {
    const defaultSelect: AccountSelectFields = {
      id: true,
      platform: true,
      accountName: true,
      accountHandle: true,
      isActive: true,
      connectedAt: true,
      lastSyncAt: true,
      accountMetadata: true,
    };

    return await this.prisma.socialMediaAccount.findMany({
      where: { userId },
      select: select || defaultSelect,
      orderBy: { connectedAt: 'desc' },
    });
  }

  async findByUserAndPlatformHandle(
    userId: string,
    platform: string,
    accountHandle: string,
  ) {
    return await this.prisma.socialMediaAccount.findUnique({
      where: {
        userId_platform_accountHandle: {
          userId,
          platform: platform as
            | 'TWITTER'
            | 'INSTAGRAM'
            | 'FACEBOOK'
            | 'LINKEDIN'
            | 'TIKTOK'
            | 'YOUTUBE',
          accountHandle,
        },
      },
    });
  }

  async findById(accountId: string) {
    return await this.prisma.socialMediaAccount.findUnique({
      where: { id: accountId },
    });
  }

  async create(data: CreateAccountData, select?: AccountSelectFields) {
    const defaultSelect: AccountSelectFields = {
      id: true,
      platform: true,
      accountName: true,
      accountHandle: true,
      isActive: true,
      connectedAt: true,
      accountMetadata: true,
      lastSyncAt: true,
    };

    return await this.prisma.socialMediaAccount.create({
      data: {
        platform: data.platform as
          | 'TWITTER'
          | 'INSTAGRAM'
          | 'FACEBOOK'
          | 'LINKEDIN'
          | 'TIKTOK'
          | 'YOUTUBE',
        accountName: data.accountName,
        accountHandle: data.accountHandle,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        tokenExpiresAt: data.tokenExpiresAt,
        accountMetadata: data.accountMetadata,
        user: {
          connect: { id: data.userId },
        },
      },
      select: select || defaultSelect,
    });
  }

  async update(
    accountId: string,
    data: UpdateAccountData,
    select?: AccountSelectFields,
  ) {
    const defaultSelect: AccountSelectFields = {
      id: true,
      platform: true,
      accountName: true,
      accountHandle: true,
      isActive: true,
      connectedAt: true,
      lastSyncAt: true,
      accountMetadata: true,
    };

    return await this.prisma.socialMediaAccount.update({
      where: { id: accountId },
      data,
      select: select || defaultSelect,
    });
  }

  async delete(accountId: string) {
    return await this.prisma.socialMediaAccount.delete({
      where: { id: accountId },
    });
  }

  async findWithAnalytics(accountId: string) {
    return await this.prisma.socialMediaAccount.findUnique({
      where: { id: accountId },
      include: {
        _count: {
          select: {
            scheduledPosts: true,
          },
        },
      },
    });
  }

  async countActiveByUserId(userId: string): Promise<number> {
    return await this.prisma.socialMediaAccount.count({
      where: { userId, isActive: true },
    });
  }

  async updateSyncTime(accountId: string, lastSyncAt: Date) {
    return await this.prisma.socialMediaAccount.update({
      where: { id: accountId },
      data: { lastSyncAt },
    });
  }
}
