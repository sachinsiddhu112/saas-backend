import {
  Controller,
  Get,
  Post,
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
import { AnalyticsService } from './analytics.service';
import { CreateAnalyticsDto, GetAnalyticsQueryDto } from './dto/analytics.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthRequest } from '../types';

@ApiTags('Analytics')
@ApiBearerAuth()
@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get comprehensive dashboard analytics' })
  @ApiResponse({
    status: 200,
    description: 'Dashboard analytics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        overview: {
          type: 'object',
          properties: {
            totalPosts: { type: 'number' },
            totalEngagement: { type: 'number' },
            averageEngagement: { type: 'number' },
            topPerformingPost: { type: 'object' },
          },
        },
        platforms: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              platform: { type: 'string' },
              posts: { type: 'number' },
              engagement: { type: 'number' },
              growth: { type: 'number' },
            },
          },
        },
        recentActivity: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              postId: { type: 'string' },
              content: { type: 'string' },
              engagement: { type: 'number' },
              publishedAt: { type: 'string', format: 'date-time' },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid token',
  })
  async getDashboardAnalytics(@Request() req: AuthRequest) {
    return this.analyticsService.getDashboardAnalytics(req.user.id);
  }

  @Get('posts/:id')
  @ApiOperation({ summary: 'Get detailed analytics for a specific post' })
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
        reachRate: { type: 'number' },
        engagementRate: { type: 'number' },
        platformBreakdown: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              platform: { type: 'string' },
              impressions: { type: 'number' },
              engagements: { type: 'number' },
            },
          },
        },
        timeSeriesData: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              timestamp: { type: 'string', format: 'date-time' },
              engagements: { type: 'number' },
              impressions: { type: 'number' },
            },
          },
        },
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
    return this.analyticsService.getPostAnalytics(req.user.id, id);
  }

  @Get('accounts/:id')
  @ApiOperation({
    summary: 'Get analytics for a specific social media account',
  })
  @ApiParam({
    name: 'id',
    description: 'Account ID',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Account analytics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        accountId: { type: 'string' },
        platform: { type: 'string' },
        followers: { type: 'number' },
        totalPosts: { type: 'number' },
        totalEngagement: { type: 'number' },
        averageEngagement: { type: 'number' },
        engagementRate: { type: 'number' },
        growth: {
          type: 'object',
          properties: {
            followers: { type: 'number' },
            posts: { type: 'number' },
            engagement: { type: 'number' },
          },
        },
        topPosts: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              postId: { type: 'string' },
              content: { type: 'string' },
              engagement: { type: 'number' },
              publishedAt: { type: 'string', format: 'date-time' },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Account not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid token',
  })
  async getAccountAnalytics(
    @Request() req: AuthRequest,
    @Param('id') id: string,
  ) {
    return this.analyticsService.getAccountAnalytics(req.user.id, id);
  }

  @Get('engagement-trends')
  @ApiOperation({ summary: 'Get engagement trends over time' })
  @ApiQuery({
    name: 'startDate',
    required: false,
    description: 'Start date for the analysis (ISO 8601 format)',
    type: String,
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    description: 'End date for the analysis (ISO 8601 format)',
    type: String,
  })
  @ApiQuery({
    name: 'platform',
    required: false,
    description: 'Filter by platform',
    type: String,
  })
  @ApiQuery({
    name: 'groupBy',
    required: false,
    description: 'Group results by day, week, or month',
    enum: ['day', 'week', 'month'],
  })
  @ApiResponse({
    status: 200,
    description: 'Engagement trends retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        trends: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              period: { type: 'string' },
              totalEngagement: { type: 'number' },
              totalImpressions: { type: 'number' },
              engagementRate: { type: 'number' },
              postCount: { type: 'number' },
            },
          },
        },
        summary: {
          type: 'object',
          properties: {
            totalPosts: { type: 'number' },
            averageEngagement: { type: 'number' },
            bestPerformingPeriod: { type: 'string' },
            worstPerformingPeriod: { type: 'string' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid token',
  })
  async getEngagementTrends(
    @Request() req: AuthRequest,
    @Query() query: GetAnalyticsQueryDto,
  ) {
    return this.analyticsService.getEngagementTrends(req.user.id, query);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new analytics record' })
  @ApiBody({ type: CreateAnalyticsDto })
  @ApiResponse({
    status: 201,
    description: 'Analytics record successfully created',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        postId: { type: 'string' },
        platform: { type: 'string' },
        impressions: { type: 'number' },
        engagements: { type: 'number' },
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
  async createAnalyticsRecord(@Body() createAnalyticsDto: CreateAnalyticsDto) {
    return this.analyticsService.createAnalyticsRecord(createAnalyticsDto);
  }
}
