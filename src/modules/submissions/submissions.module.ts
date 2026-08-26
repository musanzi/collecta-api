import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Collection } from '@/modules/collections/entities';
import { CollectionVersion } from '@/modules/collection-versions/entities';
import { CommandHandlers } from './commands/handlers';
import { SubmissionsController } from './controllers/submissions.controller';
import { Submission } from './entities';
import { QueryHandlers } from './queries/handlers';

@Module({
  imports: [TypeOrmModule.forFeature([Submission, Collection, CollectionVersion])],
  controllers: [SubmissionsController],
  providers: [...CommandHandlers, ...QueryHandlers]
})
export class SubmissionsModule {}
