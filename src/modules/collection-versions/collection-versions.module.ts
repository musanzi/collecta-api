import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Collection } from '@/modules/collections/entities';
import { CommandHandlers } from './commands/handlers';
import { CollectionVersionsController } from './controllers/collection-versions.controller';
import { CollectionVersion } from './entities';
import { QueryHandlers } from './queries/handlers';

@Module({
  imports: [TypeOrmModule.forFeature([CollectionVersion, Collection])],
  controllers: [CollectionVersionsController],
  providers: [...CommandHandlers, ...QueryHandlers],
  exports: [TypeOrmModule]
})
export class CollectionVersionsModule {}
