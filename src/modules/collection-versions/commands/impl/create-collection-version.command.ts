import { Command } from '@nestjs/cqrs';
import { CreateCollectionVersionDto } from '../../dto';
import { CollectionVersion } from '../../entities';

export class CreateCollectionVersion extends Command<CollectionVersion> {
  constructor(public readonly dto: CreateCollectionVersionDto) {
    super();
  }
}
