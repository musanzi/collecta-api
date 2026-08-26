import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommandHandlers } from './commands/handlers';
import { CollectionsController } from './controllers/collections.controller';
import { Collection } from './entities';
import { QueryHandlers } from './queries/handlers';
import { CollectionSubscriber } from './subscribers';

@Module({
  imports: [TypeOrmModule.forFeature([Collection])],
  controllers: [CollectionsController],
  providers: [CollectionSubscriber, ...CommandHandlers, ...QueryHandlers],
  exports: [TypeOrmModule]
})
export class CollectionsModule {}
