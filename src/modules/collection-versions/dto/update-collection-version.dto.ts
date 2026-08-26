import { PartialType } from '@nestjs/swagger';
import { CreateCollectionVersionDto } from './create-collection-version.dto';

export class UpdateCollectionVersionDto extends PartialType<CreateCollectionVersionDto>(CreateCollectionVersionDto) {}
