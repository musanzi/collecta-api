import { Logger, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Submission } from '../../entities';
import { FindSubmissionById } from '../impl';

@QueryHandler(FindSubmissionById)
export class FindSubmissionByIdHandler implements IQueryHandler<FindSubmissionById, Submission> {
  private readonly logger = new Logger(FindSubmissionByIdHandler.name);

  constructor(@InjectRepository(Submission) private readonly repository: Repository<Submission>) {}

  async execute({ id }: FindSubmissionById): Promise<Submission> {
    try {
      return await this.repository.findOneOrFail({
        where: { id },
        relations: { collection: true, collectionVersion: true, agent: true }
      });
    } catch (error) {
      this.logger.error(`Find submission failed id="${id}": ${error instanceof Error ? error.message : String(error)}`);
      throw new NotFoundException('Soumission introuvable');
    }
  }
}
