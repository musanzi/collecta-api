import { Query } from '@nestjs/cqrs';
import { Collection } from '../../entities';
import { IFilterCollections } from '../../interfaces';

export class FindCollections extends Query<[Collection[], number]> {
  constructor(public readonly params: IFilterCollections = {}) {
    super();
  }
}
