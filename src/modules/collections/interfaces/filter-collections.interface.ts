import { IPagination } from '@/shared/interfaces';
import { CollectionStatus } from './collection-status.interface';

export interface IFilterCollections extends IPagination {
  q?: string;
  status?: CollectionStatus;
  createdById?: string;
}
