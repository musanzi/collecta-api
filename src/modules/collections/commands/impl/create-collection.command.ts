import { Command } from '@nestjs/cqrs';
import { CreateCollectionDto } from '../../dto';
import { Collection } from '../../entities';

export class CreateCollection extends Command<Collection> {
  constructor(
    public readonly dto: CreateCollectionDto,
    public readonly createdById: string
  ) {
    super();
  }
}
