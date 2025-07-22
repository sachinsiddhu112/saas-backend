import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsObject,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum Platform {
  TWITTER = 'TWITTER',
  INSTAGRAM = 'INSTAGRAM',
  FACEBOOK = 'FACEBOOK',
  LINKEDIN = 'LINKEDIN',
  TIKTOK = 'TIKTOK',
  YOUTUBE = 'YOUTUBE',
}

export class ConnectAccountDto {
  @ApiProperty({
    description: 'Social media platform',
    enum: Platform,
    example: Platform.TWITTER,
  })
  @IsEnum(Platform)
  platform: Platform;

  @ApiProperty({
    description: 'Display name for the account',
    example: 'My Business Account',
  })
  @IsString()
  @IsNotEmpty()
  accountName: string;

  @ApiProperty({
    description: 'Account handle/username on the platform',
    example: '@mybusiness',
  })
  @IsString()
  @IsNotEmpty()
  accountHandle: string;

  @ApiProperty({
    description: 'Access token from the social media platform',
    example: 'abc123xyz789token',
  })
  @IsString()
  @IsNotEmpty()
  accessToken: string;

  @ApiPropertyOptional({
    description: 'Refresh token for token renewal',
    example: 'refresh_abc123xyz789',
  })
  @IsOptional()
  @IsString()
  refreshToken?: string;

  @ApiPropertyOptional({
    description: 'Token expiration date',
    example: '2024-12-31T23:59:59.000Z',
  })
  @IsOptional()
  tokenExpiresAt?: Date;

  @ApiPropertyOptional({
    description: 'Additional platform-specific metadata',
    example: {
      userId: '123456789',
      screenName: 'mybusiness',
      followersCount: 1500,
    },
  })
  @IsOptional()
  @IsObject()
  accountMetadata?: any;
}

export class UpdateAccountDto {
  @ApiPropertyOptional({
    description: 'Display name for the account',
    example: 'Updated Business Account',
  })
  @IsOptional()
  @IsString()
  accountName?: string;

  @ApiPropertyOptional({
    description: 'Account handle/username on the platform',
    example: '@updatedbusiness',
  })
  @IsOptional()
  @IsString()
  accountHandle?: string;

  @ApiPropertyOptional({
    description: 'Whether the account is active for posting',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Token expiration date',
    example: '2024-12-31T23:59:59.000Z',
  })
  @IsOptional()
  @IsString()
  tokenExpiresAt?: string;

  @ApiPropertyOptional({
    description: 'Additional platform-specific metadata',
    example: {
      userId: '123456789',
      screenName: 'updatedbusiness',
      followersCount: 1750,
    },
  })
  @IsOptional()
  @IsObject()
  accountMetadata?: any;
}

export class RefreshTokenDto {
  @ApiProperty({
    description: 'Refresh token to obtain new access token',
    example: 'refresh_abc123xyz789',
  })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}
