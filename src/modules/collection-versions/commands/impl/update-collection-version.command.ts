import { Command } from '@nestjs/cqrs';
import { UpdateCollectionVersionDto } from '../../dto';
import { CollectionVersion } from '../../entities';

export class UpdateCollectionVersion extends Command<CollectionVersion> {
  constructor(
    public readonly id: string,
    public readonly dto: UpdateCollectionVersionDto
  ) {
    super();
  }
}
