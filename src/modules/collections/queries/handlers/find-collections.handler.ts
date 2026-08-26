import { BadRequestException, Logger } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { parsePaginationParams } from '@/shared/helpers';
import { Collection } from '../../entities';
import { FindCollections } from '../impl';

@QueryHandler(FindCollections)
export class FindCollectionsHandler implements IQueryHandler<FindCollections, [Collection[], number]> {
  private readonly logger = new Logger(FindCollectionsHandler.name);

  constructor(@InjectRepository(Collection) private readonly repository: Repository<Collection>) {}

  async execute({ params }: FindCollections): Promise<[Collection[], number]> {
    try {
      const builder = this.repository
        .createQueryBuilder('collection')
        .leftJoinAndSelect('collection.createdBy', 'createdBy')
        .orderBy('collection.updatedAt', 'DESC');
      if (params.q) {
        builder.andWhere(
          new Brackets((query) =>
            query
              .where('collection.name ILIKE :q', { q: `%${params.q}%` })
              .orWhere('collection.slug ILIKE :q', { q: `%${params.q}%` })
          )
        );
      }
      if (params.status) builder.andWhere('collection.status = :status', { status: params.status });
      if (params.createdById)
        builder.andWhere('collection.createdById = :createdById', { createdById: params.createdById });
      if (Object.keys(params).length > 0) {
        const { pageNumber, limitNumber } = parsePaginationParams(params);
        builder.skip((pageNumber - 1) * limitNumber).take(limitNumber);
      }
      return await builder.getManyAndCount();
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      this.logger.error(`Find collections failed: ${error instanceof Error ? error.message : String(error)}`);
      throw new BadRequestException('Collections introuvables');
    }
  }
}
