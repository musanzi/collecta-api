import { Logger, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CollectionVersion } from '../../entities';
import { FindCollectionVersionById } from '../impl';

@QueryHandler(FindCollectionVersionById)
export class FindCollectionVersionByIdHandler implements IQueryHandler<FindCollectionVersionById, CollectionVersion> {
  private readonly logger = new Logger(FindCollectionVersionByIdHandler.name);

  constructor(@InjectRepository(CollectionVersion) private readonly repository: Repository<CollectionVersion>) {}

  async execute({ id }: FindCollectionVersionById): Promise<CollectionVersion> {
    try {
      return await this.repository.findOneOrFail({ where: { id }, relations: { collection: true } });
    } catch (error) {
      this.logger.error(
        `Find collection version failed id="${id}": ${error instanceof Error ? error.message : String(error)}`
      );
      throw new NotFoundException('Version de collection introuvable');
    }
  }
}
