import { Provider } from '@nestjs/common';
import { CreateCollectionHandler } from './create-collection.handler';
import { DeleteCollectionHandler } from './delete-collection.handler';
import { UpdateCollectionHandler } from './update-collection.handler';

export const CommandHandlers: Provider[] = [CreateCollectionHandler, UpdateCollectionHandler, DeleteCollectionHandler];
