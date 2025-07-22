import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { CreatePostDto, UpdatePostDto, SchedulePostDto } from './dto/post.dto';
import {
  PostsRepository,
  CreatePostData,
  UpdatePostData,
} from '../repositories/posts.repository';
import { ScheduledPostsRepository } from '../repositories/scheduled-posts.repository';
import { AccountsRepository } from '../repositories/accounts.repository';

@Injectable()
export class PostsService {
  constructor(
    private readonly postsRepository: PostsRepository,
    private readonly scheduledPostsRepository: ScheduledPostsRepository,
    private readonly accountsRepository: AccountsRepository,
  ) {}

  async createPost(userId: string, createPostDto: CreatePostDto) {
    const createData: CreatePostData = {
      ...createPostDto,
      userId,
      scheduledAt: createPostDto.scheduledAt
        ? new Date(createPostDto.scheduledAt)
        : undefined,
    };

    return this.postsRepository.create(createData);
  }

  async getAllPosts(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      this.postsRepository.findManyByUserId(userId, skip, limit),
      this.postsRepository.countByUserId(userId),
    ]);

    return {
      posts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit,
      },
    };
  }

  async getPostById(userId: string, postId: string) {
    const post = await this.postsRepository.findById(postId);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return post;
  }

  async updatePost(
    userId: string,
    postId: string,
    updatePostDto: UpdatePostDto,
  ) {
    const existingPost = await this.postsRepository.findByIdSimple(postId);

    if (!existingPost) {
      throw new NotFoundException('Post not found');
    }

    if (existingPost.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const updateData: UpdatePostData = {
      ...updatePostDto,
      scheduledAt: updatePostDto.scheduledAt
        ? new Date(updatePostDto.scheduledAt)
        : undefined,
    };

    return this.postsRepository.update(postId, updateData);
  }

  async deletePost(userId: string, postId: string) {
    const existingPost = await this.postsRepository.findByIdSimple(postId);

    if (!existingPost) {
      throw new NotFoundException('Post not found');
    }

    if (existingPost.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    await this.postsRepository.delete(postId);

    return { message: 'Post deleted successfully' };
  }

  async schedulePost(userId: string, schedulePostDto: SchedulePostDto) {
    const { postId, platformAccountIds, scheduledAt } = schedulePostDto;

    // Verify the post exists and belongs to the user
    const post = await this.postsRepository.findByIdSimple(postId);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    // Verify all platform accounts belong to the user
    const platformAccounts = await Promise.all(
      platformAccountIds.map((id) => this.accountsRepository.findById(id)),
    );

    const validAccounts = platformAccounts.filter(
      (account) => account && account.userId === userId,
    );

    if (validAccounts.length !== platformAccountIds.length) {
      throw new ForbiddenException('One or more platform accounts are invalid');
    }

    // Create scheduled posts
    const scheduledPosts = platformAccountIds.map((platformAccountId) => ({
      postId,
      platformAccountId,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(),
    }));

    return this.scheduledPostsRepository.createMany(scheduledPosts);
  }

  async getPostAnalytics(userId: string, postId: string) {
    const post = await this.postsRepository.findByIdSimple(postId);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    // Get analytics data for this post
    return this.postsRepository.findWithAnalytics(postId);
  }
}
