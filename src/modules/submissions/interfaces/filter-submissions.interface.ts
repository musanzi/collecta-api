import { IPagination } from '@/shared/interfaces';

export interface IFilterSubmissions extends IPagination {
  collectionId?: string;
  collectionVersionId?: string;
  agentId?: string;
  deviceId?: string;
}
