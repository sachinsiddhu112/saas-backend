import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PostType, PostStatus } from '@prisma/client';

export interface CreatePostData {
  userId: string;
  title?: string;
  content: string;
  mediaUrls?: string[];
  postType?: PostType;
  scheduledAt?: Date;
  platformSpecificData?: any;
}

export interface UpdatePostData {
  title?: string;
  content?: string;
  mediaUrls?: string[];
  postType?: PostType;
  status?: PostStatus;
  scheduledAt?: Date;
  platformSpecificData?: any;
}

export interface PostWithUser {
  id: string;
  title: string | null;
  content: string;
  mediaUrls: string[];
  status: PostStatus;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
}

@Injectable()
export class PostsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreatePostData) {
    return await this.prisma.post.create({
      data: {
        userId: data.userId,
        title: data.title,
        content: data.content,
        mediaUrls: data.mediaUrls || [],
        postType: data.postType || 'TEXT',
        status: 'DRAFT',
        scheduledAt: data.scheduledAt,
        platformSpecificData: data.platformSpecificData || {},
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });
  }

  async findManyByUserId(userId: string, skip: number, take: number) {
    return await this.prisma.post.findMany({
      where: { userId },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });
  }

  async findById(postId: string) {
    return await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        scheduledPosts: {
          include: {
            platformAccount: true,
          },
        },
      },
    });
  }

  async findByIdSimple(postId: string) {
    return await this.prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, userId: true },
    });
  }

  async findWithAnalytics(postId: string) {
    return await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        scheduledPosts: {
          include: {
            platformAccount: true,
          },
        },
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async countByUserId(userId: string): Promise<number> {
    return await this.prisma.post.count({
      where: { userId },
    });
  }

  async countByStatus(userId: string, status: PostStatus): Promise<number> {
    return await this.prisma.post.count({
      where: {
        userId,
        status,
      },
    });
  }

  async update(postId: string, data: UpdatePostData) {
    return await this.prisma.post.update({
      where: { id: postId },
      data,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });
  }

  async delete(postId: string): Promise<void> {
    await this.prisma.post.delete({
      where: { id: postId },
    });
  }

  async updateStatus(postId: string, status: PostStatus, publishedAt?: Date) {
    return await this.prisma.post.update({
      where: { id: postId },
      data: {
        status,
        publishedAt,
      },
    });
  }

  async findByIdWithScheduledPosts(postId: string) {
    return await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        scheduledPosts: {
          where: { status: 'COMPLETED' },
          include: { platformAccount: true },
        },
      },
    });
  }
}
