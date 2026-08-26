import { Provider } from '@nestjs/common';
import { FindCollectionVersionByIdHandler } from './find-collection-version-by-id.handler';
import { FindCollectionVersionsHandler } from './find-collection-versions.handler';

export const QueryHandlers: Provider[] = [FindCollectionVersionsHandler, FindCollectionVersionByIdHandler];
