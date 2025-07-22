import { Module } from '@nestjs/common';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PostsRepository } from '../repositories/posts.repository';
import { ScheduledPostsRepository } from '../repositories/scheduled-posts.repository';
import { AccountsRepository } from '../repositories/accounts.repository';

@Module({
  imports: [PrismaModule],
  controllers: [PostsController],
  providers: [
    PostsService,
    PostsRepository,
    ScheduledPostsRepository,
    AccountsRepository,
  ],
  exports: [PostsService],
})
export class PostsModule {}
