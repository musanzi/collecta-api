import { IPagination } from '@/shared/interfaces';

export interface IFilterCollectionVersions extends IPagination {
  collectionId?: string;
  published?: boolean | string;
}
