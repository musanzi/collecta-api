import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsObject, IsOptional, IsUUID, Min } from 'class-validator';
import { ICollectionSchema } from '../interfaces';

export class CreateCollectionVersionDto {
  @IsUUID()
  collectionId: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  version: number;

  @IsObject()
  schema: ICollectionSchema;

  @IsOptional()
  @IsDateString()
  publishedAt?: string;
}
