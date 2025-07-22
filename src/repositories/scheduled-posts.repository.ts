import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ScheduledPostStatus } from '@prisma/client';

export interface CreateScheduledPostData {
  postId: string;
  platformAccountId: string;
  scheduledAt: Date;
}

@Injectable()
export class ScheduledPostsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateScheduledPostData) {
    return await this.prisma.scheduledPost.create({
      data,
    });
  }

  async createMany(data: CreateScheduledPostData[]) {
    return await this.prisma.scheduledPost.createMany({
      data,
    });
  }

  async findByPlatformAccountId(platformAccountId: string) {
    return await this.prisma.scheduledPost.findMany({
      where: { platformAccountId },
      include: {
        post: {
          select: {
            id: true,
            title: true,
            content: true,
            postType: true,
          },
        },
      },
      orderBy: { scheduledAt: 'asc' },
    });
  }

  async findPendingPosts() {
    return await this.prisma.scheduledPost.findMany({
      where: {
        status: 'PENDING',
        scheduledAt: {
          lte: new Date(),
        },
      },
      include: {
        post: true,
        platformAccount: true,
      },
    });
  }

  async updateStatus(
    scheduledPostId: string,
    status: ScheduledPostStatus,
    platformPostId?: string,
    errorMessage?: string,
  ) {
    return await this.prisma.scheduledPost.update({
      where: { id: scheduledPostId },
      data: {
        status,
        platformPostId,
        errorMessage,
        retryCount: errorMessage ? { increment: 1 } : undefined,
        updatedAt: new Date(),
      },
    });
  }

  async countByUserIdAndStatus(
    userId: string,
    statuses: ScheduledPostStatus[],
  ): Promise<number> {
    return await this.prisma.scheduledPost.count({
      where: {
        post: { userId },
        status: { in: statuses },
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.scheduledPost.delete({
      where: { id },
    });
  }

  async findByIdWithDetails(scheduledPostId: string) {
    return await this.prisma.scheduledPost.findUnique({
      where: { id: scheduledPostId },
      include: {
        post: true,
        platformAccount: true,
      },
    });
  }

  async countByPostIdAndStatuses(
    postId: string,
    statuses: ScheduledPostStatus[],
  ) {
    return await this.prisma.scheduledPost.count({
      where: {
        postId,
        status: { in: statuses },
      },
    });
  }
}
