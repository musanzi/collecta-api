import { Query } from '@nestjs/cqrs';
import { CollectionVersion } from '../../entities';

export class FindCollectionVersionById extends Query<CollectionVersion> {
  constructor(public readonly id: string) {
    super();
  }
}
