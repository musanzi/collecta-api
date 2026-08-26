import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Submission } from '../../entities';
import { FindSubmissionById } from '../../queries';
import { DeleteSubmission } from '../impl';

@CommandHandler(DeleteSubmission)
export class DeleteSubmissionHandler implements ICommandHandler<DeleteSubmission, void> {
  private readonly logger = new Logger(DeleteSubmissionHandler.name);

  constructor(
    @InjectRepository(Submission) private readonly repository: Repository<Submission>,
    private readonly queryBus: QueryBus
  ) {}

  async execute({ id }: DeleteSubmission): Promise<void> {
    try {
      await this.queryBus.execute(new FindSubmissionById(id));
      await this.repository.delete(id);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(
        `Delete submission failed id="${id}": ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException('Suppression de la soumission impossible');
    }
  }
}
