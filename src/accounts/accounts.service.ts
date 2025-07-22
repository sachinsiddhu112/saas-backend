import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { ConnectAccountDto, UpdateAccountDto } from './dto/account.dto';
import {
  AccountsRepository,
  CreateAccountData,
  UpdateAccountData,
} from '../repositories/accounts.repository';
import { AnalyticsRepository } from '../repositories/analytics.repository';
import { ScheduledPostsRepository } from '../repositories/scheduled-posts.repository';

@Injectable()
export class AccountsService {
  constructor(
    private readonly accountsRepository: AccountsRepository,
    private readonly analyticsRepository: AnalyticsRepository,
    private readonly scheduledPostsRepository: ScheduledPostsRepository,
  ) {}

  async getAllAccounts(userId: string) {
    return this.accountsRepository.findManyByUserId(userId);
  }

  async connectAccount(userId: string, connectAccountDto: ConnectAccountDto) {
    const { platform, accountHandle } = connectAccountDto;

    // Check if account is already connected
    const existingAccount =
      await this.accountsRepository.findByUserAndPlatformHandle(
        userId,
        platform,
        accountHandle,
      );

    if (existingAccount) {
      throw new ConflictException(
        `${platform} account @${accountHandle} is already connected`,
      );
    }

    // Create new social media account
    const createData: CreateAccountData = {
      ...connectAccountDto,
      userId,
      tokenExpiresAt: connectAccountDto.tokenExpiresAt
        ? new Date(connectAccountDto.tokenExpiresAt)
        : undefined,
    };

    return this.accountsRepository.create(createData);
  }

  async updateAccount(
    userId: string,
    accountId: string,
    updateAccountDto: UpdateAccountDto,
  ) {
    const account = await this.accountsRepository.findById(accountId);

    if (!account) {
      throw new NotFoundException('Social media account not found');
    }

    if (account.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const updateData: UpdateAccountData = {
      ...updateAccountDto,
      tokenExpiresAt: updateAccountDto.tokenExpiresAt
        ? new Date(updateAccountDto.tokenExpiresAt)
        : undefined,
    };

    return this.accountsRepository.update(accountId, updateData);
  }

  async disconnectAccount(userId: string, accountId: string) {
    const account = await this.accountsRepository.findById(accountId);

    if (!account) {
      throw new NotFoundException('Social media account not found');
    }

    if (account.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    await this.accountsRepository.delete(accountId);

    return { message: 'Account disconnected successfully' };
  }

  async refreshAccountToken(
    userId: string,
    accountId: string,
    newAccessToken: string,
    newRefreshToken?: string,
    expiresAt?: Date,
  ) {
    const account = await this.accountsRepository.findById(accountId);

    if (!account) {
      throw new NotFoundException('Social media account not found');
    }

    if (account.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const updateData: UpdateAccountData = {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken || account.refreshToken || undefined,
      tokenExpiresAt: expiresAt || account.tokenExpiresAt || undefined,
      lastSyncAt: new Date(),
    };

    return this.accountsRepository.update(accountId, updateData);
  }

  async getAccountMetrics(userId: string, accountId: string) {
    const account = await this.accountsRepository.findById(accountId);

    if (!account) {
      throw new NotFoundException('Social media account not found');
    }

    if (account.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    // Get analytics for this account
    const analytics =
      await this.analyticsRepository.findByPlatformAccountId(accountId);

    // Get scheduled posts for this account
    const scheduledPosts =
      await this.scheduledPostsRepository.findByPlatformAccountId(accountId);

    return {
      account: {
        id: account.id,
        platform: account.platform,
        accountName: account.accountName,
        accountHandle: account.accountHandle,
        connectedAt: account.connectedAt,
        lastSyncAt: account.lastSyncAt,
      },
      analytics,
      scheduledPosts,
    };
  }
}
