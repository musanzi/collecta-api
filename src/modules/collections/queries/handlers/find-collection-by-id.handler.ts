import { Logger, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Collection } from '../../entities';
import { FindCollectionById } from '../impl';

@QueryHandler(FindCollectionById)
export class FindCollectionByIdHandler implements IQueryHandler<FindCollectionById, Collection> {
  private readonly logger = new Logger(FindCollectionByIdHandler.name);

  constructor(@InjectRepository(Collection) private readonly repository: Repository<Collection>) {}

  async execute({ id }: FindCollectionById): Promise<Collection> {
    try {
      return await this.repository.findOneOrFail({ where: { id }, relations: { createdBy: true } });
    } catch (error) {
      this.logger.error(`Find collection failed id="${id}": ${error instanceof Error ? error.message : String(error)}`);
      throw new NotFoundException('Collection introuvable');
    }
  }
}
