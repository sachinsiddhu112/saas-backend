import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { SchedulingService } from './scheduling.service';
import {
  PostPublishingProcessor,
  AnalyticsCollectionProcessor,
} from './processors';
import { SocialMediaModule } from '../social-media/social-media.module';
import { PrismaModule } from '../prisma/prisma.module';
import { ScheduledPostsRepository } from '../repositories/scheduled-posts.repository';
import { PostsRepository } from '../repositories/posts.repository';
import { AccountsRepository } from '../repositories/accounts.repository';
import { AnalyticsRepository } from '../repositories/analytics.repository';

@Module({
  imports: [
    BullModule.registerQueue(
      {
        name: 'post-publishing',
        redis: {
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379'),
        },
      },
      {
        name: 'analytics-collection',
        redis: {
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379'),
        },
      },
    ),
    PrismaModule,
    SocialMediaModule,
  ],
  providers: [
    SchedulingService,
    PostPublishingProcessor,
    AnalyticsCollectionProcessor,
    ScheduledPostsRepository,
    PostsRepository,
    AccountsRepository,
    AnalyticsRepository,
  ],
  exports: [SchedulingService],
})
export class SchedulingModule {}
