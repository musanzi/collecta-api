import { Query } from '@nestjs/cqrs';
import { Collection } from '../../entities';

export class FindCollectionById extends Query<Collection> {
  constructor(public readonly id: string) {
    super();
  }
}
