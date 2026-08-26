import { BadRequestException, Logger } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { parsePaginationParams } from '@/shared/helpers';
import { CollectionVersion } from '../../entities';
import { FindCollectionVersions } from '../impl';

@QueryHandler(FindCollectionVersions)
export class FindCollectionVersionsHandler implements IQueryHandler<
  FindCollectionVersions,
  [CollectionVersion[], number]
> {
  private readonly logger = new Logger(FindCollectionVersionsHandler.name);

  constructor(@InjectRepository(CollectionVersion) private readonly repository: Repository<CollectionVersion>) {}

  async execute({ params }: FindCollectionVersions): Promise<[CollectionVersion[], number]> {
    try {
      const builder = this.repository
        .createQueryBuilder('version')
        .leftJoinAndSelect('version.collection', 'collection')
        .orderBy('version.version', 'DESC');
      if (params.collectionId)
        builder.andWhere('version.collectionId = :collectionId', { collectionId: params.collectionId });
      if (params.published === true || params.published === 'true') builder.andWhere('version.publishedAt IS NOT NULL');
      if (params.published === false || params.published === 'false') builder.andWhere('version.publishedAt IS NULL');
      if (Object.keys(params).length > 0) {
        const { pageNumber, limitNumber } = parsePaginationParams(params);
        builder.skip((pageNumber - 1) * limitNumber).take(limitNumber);
      }
      return await builder.getManyAndCount();
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      this.logger.error(`Find collection versions failed: ${error instanceof Error ? error.message : String(error)}`);
      throw new BadRequestException('Versions de collection introuvables');
    }
  }
}
