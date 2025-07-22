import { Module } from '@nestjs/common';
import { AccountsController } from './accounts.controller';
import { AccountsService } from './accounts.service';
import { AccountsRepository } from 'src/repositories/accounts.repository';
import { AnalyticsRepository } from 'src/repositories/analytics.repository';
import { ScheduledPostsRepository } from 'src/repositories/scheduled-posts.repository';

@Module({
  controllers: [AccountsController],
  providers: [
    AccountsRepository,
    AnalyticsRepository,
    ScheduledPostsRepository,
    AccountsService,
  ],
  exports: [AccountsService],
})
export class AccountsModule {}
