import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { Injectable, Logger } from '@nestjs/common';
import { ScheduledPostsRepository } from '../repositories/scheduled-posts.repository';
import { PostsRepository } from '../repositories/posts.repository';
import { AccountsRepository } from '../repositories/accounts.repository';
import { AnalyticsRepository } from '../repositories/analytics.repository';
import { SocialMediaService } from '../social-media/social-media.service';

@Processor('post-publishing')
@Injectable()
export class PostPublishingProcessor {
  private readonly logger = new Logger(PostPublishingProcessor.name);

  constructor(
    private readonly scheduledPostsRepository: ScheduledPostsRepository,
    private readonly postsRepository: PostsRepository,
    private readonly accountsRepository: AccountsRepository,
    private readonly socialMediaService: SocialMediaService,
  ) {}

  @Process('publish-post')
  async handlePostPublishing(job: Job<{ scheduledPostId: string }>) {
    const { scheduledPostId } = job.data;

    try {
      this.logger.log(
        `Processing post publishing for scheduled post: ${scheduledPostId}`,
      );

      // Get scheduled post details
      const scheduledPost =
        await this.scheduledPostsRepository.findByIdWithDetails(
          scheduledPostId,
        );

      if (!scheduledPost) {
        throw new Error('Scheduled post not found');
      }

      if (scheduledPost.status !== 'PENDING') {
        this.logger.warn(
          `Scheduled post ${scheduledPostId} is not pending, skipping`,
        );
        return;
      }

      // Update status to processing
      await this.scheduledPostsRepository.updateStatus(
        scheduledPostId,
        'PROCESSING',
      );

      // Publish to social media platform
      const result = await this.socialMediaService.publishPost(
        scheduledPost.platformAccount.platform,
        scheduledPost.platformAccount,
        scheduledPost.post,
      );

      // Update scheduled post with result
      await this.scheduledPostsRepository.updateStatus(
        scheduledPostId,
        'COMPLETED',
        result.platformPostId,
      );

      // Update post status if all scheduled posts are completed
      const remainingScheduledPosts =
        await this.scheduledPostsRepository.countByPostIdAndStatuses(
          scheduledPost.postId,
          ['PENDING', 'PROCESSING'],
        );

      if (remainingScheduledPosts === 0) {
        await this.postsRepository.updateStatus(
          scheduledPost.postId,
          'PUBLISHED',
          new Date(),
        );
      }

      this.logger.log(
        `Successfully published post to ${scheduledPost.platformAccount.platform}`,
      );
    } catch (error) {
      this.logger.error(`Failed to publish post: ${error.message}`);

      // Update scheduled post with error
      await this.scheduledPostsRepository.updateStatus(
        scheduledPostId,
        'FAILED',
        undefined,
        error.message,
      );

      throw error;
    }
  }
}

@Processor('analytics-collection')
@Injectable()
export class AnalyticsCollectionProcessor {
  private readonly logger = new Logger(AnalyticsCollectionProcessor.name);

  constructor(
    private readonly scheduledPostsRepository: ScheduledPostsRepository,
    private readonly postsRepository: PostsRepository,
    private readonly accountsRepository: AccountsRepository,
    private readonly analyticsRepository: AnalyticsRepository,
    private readonly socialMediaService: SocialMediaService,
  ) {}

  @Process('collect-analytics')
  async handleAnalyticsCollection(
    job: Job<{ postId?: string; platformAccountId?: string }>,
  ) {
    const { postId, platformAccountId } = job.data;

    try {
      this.logger.log(
        `Collecting analytics for post: ${postId}, account: ${platformAccountId}`,
      );

      if (postId) {
        await this.collectPostAnalytics(postId);
      }

      if (platformAccountId) {
        await this.collectAccountAnalytics(platformAccountId);
      }

      this.logger.log('Analytics collection completed successfully');
    } catch (error) {
      this.logger.error(`Failed to collect analytics: ${error.message}`);
      throw error;
    }
  }

  private async collectPostAnalytics(postId: string) {
    // Get post with its scheduled posts
    const post = await this.postsRepository.findByIdWithScheduledPosts(postId);

    if (!post) {
      throw new Error('Post not found');
    }

    // Collect analytics for each published post
    for (const scheduledPost of post.scheduledPosts) {
      if (scheduledPost.platformPostId) {
        const analytics = await this.socialMediaService.getPostAnalytics(
          scheduledPost.platformAccount.platform,
          scheduledPost.platformAccount,
          scheduledPost.platformPostId,
        );

        // Save analytics to database
        await this.analyticsRepository.create({
          postId,
          platformAccountId: scheduledPost.platformAccountId,
          platform: scheduledPost.platformAccount.platform,
          metrics: analytics,
        });
      }
    }
  }

  private async collectAccountAnalytics(platformAccountId: string) {
    // Get account details
    const account = await this.accountsRepository.findById(platformAccountId);

    if (!account) {
      throw new Error('Social media account not found');
    }

    // Collect account-level analytics
    const analytics = await this.socialMediaService.getAccountAnalytics(
      account.platform,
      account,
    );

    // Save analytics to database
    await this.analyticsRepository.create({
      platformAccountId,
      platform: account.platform,
      metrics: analytics,
    });

    // Update last sync time
    await this.accountsRepository.updateSyncTime(platformAccountId, new Date());
  }
}
