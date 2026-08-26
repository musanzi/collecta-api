import { Provider } from '@nestjs/common';
import { CreateCollectionVersionHandler } from './create-collection-version.handler';
import { DeleteCollectionVersionHandler } from './delete-collection-version.handler';
import { UpdateCollectionVersionHandler } from './update-collection-version.handler';

export const CommandHandlers: Provider[] = [
  CreateCollectionVersionHandler,
  UpdateCollectionVersionHandler,
  DeleteCollectionVersionHandler
];
