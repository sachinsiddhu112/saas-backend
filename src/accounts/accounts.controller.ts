import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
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
} from '@nestjs/swagger';
import { AccountsService } from './accounts.service';
import { ConnectAccountDto, UpdateAccountDto } from './dto/account.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthRequest } from '../types';

@ApiTags('Social Media Accounts')
@ApiBearerAuth()
@Controller('accounts')
@UseGuards(JwtAuthGuard)
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all connected social media accounts' })
  @ApiResponse({
    status: 200,
    description: 'Accounts retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          platform: { type: 'string' },
          username: { type: 'string' },
          displayName: { type: 'string' },
          isActive: { type: 'boolean' },
          connectedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - invalid token',
  })
  async getAllAccounts(@Request() req: AuthRequest) {
    return this.accountsService.getAllAccounts(req.user.id);
  }

  @Post('connect')
  @ApiOperation({ summary: 'Connect a new social media account' })
  @ApiBody({ type: ConnectAccountDto })
  @ApiResponse({
    status: 201,
    description: 'Account successfully connected',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        platform: { type: 'string' },
        username: { type: 'string' },
        displayName: { type: 'string' },
        isActive: { type: 'boolean' },
        connectedAt: { type: 'string', format: 'date-time' },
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
  async connectAccount(
    @Request() req: AuthRequest,
    @Body() connectAccountDto: ConnectAccountDto,
  ) {
    return this.accountsService.connectAccount(req.user.id, connectAccountDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update social media account settings' })
  @ApiParam({
    name: 'id',
    description: 'Account ID',
    type: String,
  })
  @ApiBody({ type: UpdateAccountDto })
  @ApiResponse({
    status: 200,
    description: 'Account successfully updated',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        platform: { type: 'string' },
        username: { type: 'string' },
        displayName: { type: 'string' },
        isActive: { type: 'boolean' },
        updatedAt: { type: 'string', format: 'date-time' },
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
  async updateAccount(
    @Request() req: AuthRequest,
    @Param('id') id: string,
    @Body() updateAccountDto: UpdateAccountDto,
  ) {
    return this.accountsService.updateAccount(
      req.user.id,
      id,
      updateAccountDto,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Disconnect social media account' })
  @ApiParam({
    name: 'id',
    description: 'Account ID',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Account successfully disconnected',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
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
  async disconnectAccount(
    @Request() req: AuthRequest,
    @Param('id') id: string,
  ) {
    return this.accountsService.disconnectAccount(req.user.id, id);
  }

  @Put(':id/refresh')
  @ApiOperation({ summary: 'Refresh account access tokens' })
  @ApiParam({
    name: 'id',
    description: 'Account ID',
    type: String,
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        accessToken: { type: 'string', description: 'New access token' },
        refreshToken: {
          type: 'string',
          description: 'New refresh token (optional)',
        },
        expiresAt: {
          type: 'string',
          format: 'date-time',
          description: 'Token expiry date (optional)',
        },
      },
      required: ['accessToken'],
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Token successfully refreshed',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        platform: { type: 'string' },
        tokenUpdated: { type: 'boolean' },
        expiresAt: { type: 'string', format: 'date-time' },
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
  async refreshAccountToken(
    @Request() req: AuthRequest,
    @Param('id') id: string,
    @Body()
    body: { accessToken: string; refreshToken?: string; expiresAt?: string },
  ) {
    const expiresAt = body.expiresAt ? new Date(body.expiresAt) : undefined;
    return this.accountsService.refreshAccountToken(
      req.user.id,
      id,
      body.accessToken,
      body.refreshToken,
      expiresAt,
    );
  }

  @Get(':id/metrics')
  @ApiOperation({ summary: 'Get account performance metrics' })
  @ApiParam({
    name: 'id',
    description: 'Account ID',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Account metrics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        accountId: { type: 'string' },
        platform: { type: 'string' },
        followers: { type: 'number' },
        totalPosts: { type: 'number' },
        totalEngagement: { type: 'number' },
        averageEngagement: { type: 'number' },
        lastUpdated: { type: 'string', format: 'date-time' },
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
  async getAccountMetrics(
    @Request() req: AuthRequest,
    @Param('id') id: string,
  ) {
    return this.accountsService.getAccountMetrics(req.user.id, id);
  }
}
