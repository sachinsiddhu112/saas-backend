import { Module } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AnalyticsRepository } from '../repositories/analytics.repository';
import { PostsRepository } from '../repositories/posts.repository';
import { AccountsRepository } from '../repositories/accounts.repository';
import { ScheduledPostsRepository } from '../repositories/scheduled-posts.repository';

@Module({
  imports: [PrismaModule],
  controllers: [AnalyticsController],
  providers: [
    AnalyticsService,
    AnalyticsRepository,
    PostsRepository,
    AccountsRepository,
    ScheduledPostsRepository,
  ],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
