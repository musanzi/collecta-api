import { ICollectionSchema } from '@/modules/collection-versions/interfaces';
import { CollectionStatus } from '@/modules/collections/interfaces';

export interface IAppCollectionSeed {
  name: string;
  slug: string;
  description: string;
  status: CollectionStatus;
  schemas: ICollectionSchema[];
}
