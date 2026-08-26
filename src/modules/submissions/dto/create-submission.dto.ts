import { IsDateString, IsNotEmpty, IsObject, IsString, IsUUID, MaxLength } from 'class-validator';
import { ISubmissionResponses } from '../interfaces';

export class CreateSubmissionDto {
  @IsUUID()
  collectionId: string;

  @IsUUID()
  collectionVersionId: string;

  @IsObject()
  responses: ISubmissionResponses;

  @IsDateString()
  clientCreatedAt: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  deviceId: string;
}
