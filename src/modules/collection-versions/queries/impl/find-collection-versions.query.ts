import { Query } from '@nestjs/cqrs';
import { CollectionVersion } from '../../entities';
import { IFilterCollectionVersions } from '../../interfaces';

export class FindCollectionVersions extends Query<[CollectionVersion[], number]> {
  constructor(public readonly params: IFilterCollectionVersions = {}) {
    super();
  }
}
