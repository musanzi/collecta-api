import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Collection } from '@/modules/collections/entities';
import { CollectionVersion } from '@/modules/collection-versions/entities';
import { Submission } from '../../entities';
import { validateSubmissionRelations } from '../../helpers';
import { CreateSubmission } from '../impl';

@CommandHandler(CreateSubmission)
export class CreateSubmissionHandler implements ICommandHandler<CreateSubmission, Submission> {
  private readonly logger = new Logger(CreateSubmissionHandler.name);

  constructor(
    @InjectRepository(Submission) private readonly repository: Repository<Submission>,
    @InjectRepository(Collection) private readonly collectionRepository: Repository<Collection>,
    @InjectRepository(CollectionVersion) private readonly versionRepository: Repository<CollectionVersion>
  ) {}

  async execute({ dto, agentId }: CreateSubmission): Promise<Submission> {
    try {
      await validateSubmissionRelations(
        dto.collectionId,
        dto.collectionVersionId,
        this.collectionRepository,
        this.versionRepository
      );
      return await this.repository.save(
        this.repository.create({
          ...dto,
          agentId,
          clientCreatedAt: new Date(dto.clientCreatedAt),
          receivedAt: new Date()
        })
      );
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) throw error;
      this.logger.error(`Create submission failed: ${error instanceof Error ? error.message : String(error)}`);
      throw new BadRequestException('Création de la soumission impossible');
    }
  }
}
