import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SchedulingService {
  constructor(
    @InjectQueue('post-publishing') private publishQueue: Queue,
    @InjectQueue('analytics-collection') private analyticsQueue: Queue,
    private readonly prisma: PrismaService,
  ) {}

  async schedulePostPublishing(scheduledPostId: string, delay: number = 0) {
    const job = await this.publishQueue.add(
      'publish-post',
      { scheduledPostId },
      {
        delay,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      },
    );

    return job;
  }

  async scheduleAnalyticsCollection(
    postId?: string,
    platformAccountId?: string,
    delay: number = 0,
  ) {
    const job = await this.analyticsQueue.add(
      'collect-analytics',
      { postId, platformAccountId },
      {
        delay,
        attempts: 2,
        backoff: {
          type: 'fixed',
          delay: 5000,
        },
      },
    );

    return job;
  }

  async scheduleBulkAnalyticsCollection(userId: string) {
    // Schedule analytics collection for all user's posts and accounts
    const posts = await this.prisma.post.findMany({
      where: { userId, status: 'PUBLISHED' },
      select: { id: true },
    });

    const accounts = await this.prisma.socialMediaAccount.findMany({
      where: { userId, isActive: true },
      select: { id: true },
    });

    const jobs: any[] = [];

    // Schedule for posts
    for (const post of posts) {
      const job = await this.scheduleAnalyticsCollection(post.id, undefined, 0);
      jobs.push(job);
    }

    // Schedule for accounts
    for (const account of accounts) {
      const job = await this.scheduleAnalyticsCollection(
        undefined,
        account.id,
        0,
      );
      jobs.push(job);
    }

    return jobs;
  }

  async getQueueStatus() {
    const [
      publishWaiting,
      publishActive,
      publishCompleted,
      publishFailed,
      analyticsWaiting,
      analyticsActive,
      analyticsCompleted,
      analyticsFailed,
    ] = await Promise.all([
      this.publishQueue.getWaiting(),
      this.publishQueue.getActive(),
      this.publishQueue.getCompleted(),
      this.publishQueue.getFailed(),
      this.analyticsQueue.getWaiting(),
      this.analyticsQueue.getActive(),
      this.analyticsQueue.getCompleted(),
      this.analyticsQueue.getFailed(),
    ]);

    return {
      publishing: {
        waiting: publishWaiting.length,
        active: publishActive.length,
        completed: publishCompleted.length,
        failed: publishFailed.length,
      },
      analytics: {
        waiting: analyticsWaiting.length,
        active: analyticsActive.length,
        completed: analyticsCompleted.length,
        failed: analyticsFailed.length,
      },
    };
  }

  async removeJob(queueName: 'publishing' | 'analytics', jobId: string) {
    const queue =
      queueName === 'publishing' ? this.publishQueue : this.analyticsQueue;
    const job = await queue.getJob(jobId);

    if (job) {
      await job.remove();
      return { message: 'Job removed successfully' };
    }

    throw new Error('Job not found');
  }
}
