import { Provider } from '@nestjs/common';
import { FindCollectionByIdHandler } from './find-collection-by-id.handler';
import { FindCollectionsHandler } from './find-collections.handler';

export const QueryHandlers: Provider[] = [FindCollectionsHandler, FindCollectionByIdHandler];
