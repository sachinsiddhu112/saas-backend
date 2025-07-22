import {
  IsString,
  IsOptional,
  IsNumber,
  IsObject,
  IsNotEmpty,
} from 'class-validator';

export class UploadMediaDto {
  @IsString()
  @IsNotEmpty()
  filename: string;

  @IsString()
  @IsNotEmpty()
  originalName: string;

  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @IsNumber()
  size: number;

  @IsString()
  @IsNotEmpty()
  url: string;

  @IsOptional()
  @IsString()
  thumbnailUrl?: string;

  @IsOptional()
  @IsObject()
  metadata?: any;
}

export class BulkUploadDto {
  files: UploadMediaDto[];
}
