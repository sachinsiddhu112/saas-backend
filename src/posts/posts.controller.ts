import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { PostsService } from './posts.service';
import { CreatePostDto, UpdatePostDto, SchedulePostDto } from './dto/post.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthRequest, PostResponse, PostsListResponse } from '../types';

@ApiTags('Posts')
@ApiBearerAuth()
@Controller('posts')
@UseGuards(JwtAuthGuard)
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new post' })
  @ApiBody({ type: CreatePostDto })
  @ApiResponse({
    status: 201,
    description: 'Post successfully created',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        content: { type: 'string' },
        status: { type: 'string' },
        createdAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation failed',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid token',
  })
  async createPost(
    @Request() req: AuthRequest,
    @Body() createPostDto: CreatePostDto,
  ): Promise<PostResponse> {
    return this.postsService.createPost(req.user.id, createPostDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all posts with pagination' })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number (default: 1)',
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Number of items per page (default: 10)',
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Posts retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        posts: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              content: { type: 'string' },
              status: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
            },
          },
        },
        pagination: {
          type: 'object',
          properties: {
            page: { type: 'number' },
            limit: { type: 'number' },
            total: { type: 'number' },
            totalPages: { type: 'number' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid token',
  })
  async getAllPosts(
    @Request() req: AuthRequest,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<PostsListResponse> {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.postsService.getAllPosts(req.user.id, pageNum, limitNum);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get post by ID' })
  @ApiParam({
    name: 'id',
    description: 'Post ID',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Post retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        content: { type: 'string' },
        status: { type: 'string' },
        accountIds: { type: 'array', items: { type: 'string' } },
        mediaIds: { type: 'array', items: { type: 'string' } },
        createdAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Post not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid token',
  })
  async getPostById(
    @Request() req: AuthRequest,
    @Param('id') id: string,
  ): Promise<PostResponse> {
    return this.postsService.getPostById(req.user.id, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update post' })
  @ApiParam({
    name: 'id',
    description: 'Post ID',
    type: String,
  })
  @ApiBody({ type: UpdatePostDto })
  @ApiResponse({
    status: 200,
    description: 'Post successfully updated',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        content: { type: 'string' },
        status: { type: 'string' },
        updatedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Post not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid token',
  })
  async updatePost(
    @Request() req: AuthRequest,
    @Param('id') id: string,
    @Body() updatePostDto: UpdatePostDto,
  ): Promise<PostResponse> {
    return this.postsService.updatePost(req.user.id, id, updatePostDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete post' })
  @ApiParam({
    name: 'id',
    description: 'Post ID',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Post successfully deleted',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Post not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid token',
  })
  async deletePost(@Request() req: AuthRequest, @Param('id') id: string) {
    return this.postsService.deletePost(req.user.id, id);
  }

  @Post('schedule')
  @ApiOperation({ summary: 'Schedule a post for future publishing' })
  @ApiBody({ type: SchedulePostDto })
  @ApiResponse({
    status: 201,
    description: 'Post successfully scheduled',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        postId: { type: 'string' },
        scheduledFor: { type: 'string', format: 'date-time' },
        status: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation failed',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid token',
  })
  async schedulePost(
    @Request() req: AuthRequest,
    @Body() schedulePostDto: SchedulePostDto,
  ) {
    return this.postsService.schedulePost(req.user.id, schedulePostDto);
  }

  @Get(':id/analytics')
  @ApiOperation({ summary: 'Get post analytics' })
  @ApiParam({
    name: 'id',
    description: 'Post ID',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Post analytics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        postId: { type: 'string' },
        impressions: { type: 'number' },
        engagements: { type: 'number' },
        clicks: { type: 'number' },
        shares: { type: 'number' },
        comments: { type: 'number' },
        likes: { type: 'number' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Post not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid token',
  })
  async getPostAnalytics(@Request() req: AuthRequest, @Param('id') id: string) {
    return this.postsService.getPostAnalytics(req.user.id, id);
  }
}
