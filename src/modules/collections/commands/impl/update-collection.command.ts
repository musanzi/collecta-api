import { Command } from '@nestjs/cqrs';
import { UpdateCollectionDto } from '../../dto';
import { Collection } from '../../entities';

export class UpdateCollection extends Command<Collection> {
  constructor(
    public readonly id: string,
    public readonly dto: UpdateCollectionDto
  ) {
    super();
  }
}
