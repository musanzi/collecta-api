import { BadRequestException, Logger } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { parsePaginationParams } from '@/shared/helpers';
import { Submission } from '../../entities';
import { FindSubmissions } from '../impl';

@QueryHandler(FindSubmissions)
export class FindSubmissionsHandler implements IQueryHandler<FindSubmissions, [Submission[], number]> {
  private readonly logger = new Logger(FindSubmissionsHandler.name);

  constructor(@InjectRepository(Submission) private readonly repository: Repository<Submission>) {}

  async execute({ params }: FindSubmissions): Promise<[Submission[], number]> {
    try {
      const builder = this.repository
        .createQueryBuilder('submission')
        .leftJoinAndSelect('submission.collection', 'collection')
        .leftJoinAndSelect('submission.collectionVersion', 'collectionVersion')
        .leftJoinAndSelect('submission.agent', 'agent')
        .orderBy('submission.receivedAt', 'DESC');
      if (params.collectionId)
        builder.andWhere('submission.collectionId = :collectionId', { collectionId: params.collectionId });
      if (params.collectionVersionId)
        builder.andWhere('submission.collectionVersionId = :collectionVersionId', {
          collectionVersionId: params.collectionVersionId
        });
      if (params.agentId) builder.andWhere('submission.agentId = :agentId', { agentId: params.agentId });
      if (params.deviceId) builder.andWhere('submission.deviceId = :deviceId', { deviceId: params.deviceId });
      if (Object.keys(params).length > 0) {
        const { pageNumber, limitNumber } = parsePaginationParams(params);
        builder.skip((pageNumber - 1) * limitNumber).take(limitNumber);
      }
      return await builder.getManyAndCount();
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      this.logger.error(`Find submissions failed: ${error instanceof Error ? error.message : String(error)}`);
      throw new BadRequestException('Soumissions introuvables');
    }
  }
}
