import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Collection } from '@/modules/collections/entities';
import { CollectionVersion } from '@/modules/collection-versions/entities';
import { Submission } from '../../entities';
import { validateSubmissionRelations } from '../../helpers';
import { FindSubmissionById } from '../../queries';
import { UpdateSubmission } from '../impl';

@CommandHandler(UpdateSubmission)
export class UpdateSubmissionHandler implements ICommandHandler<UpdateSubmission, Submission> {
  private readonly logger = new Logger(UpdateSubmissionHandler.name);

  constructor(
    @InjectRepository(Submission) private readonly repository: Repository<Submission>,
    @InjectRepository(Collection) private readonly collectionRepository: Repository<Collection>,
    @InjectRepository(CollectionVersion) private readonly versionRepository: Repository<CollectionVersion>,
    private readonly queryBus: QueryBus
  ) {}

  async execute({ id, dto }: UpdateSubmission): Promise<Submission> {
    try {
      const entity = await this.queryBus.execute<FindSubmissionById, Submission>(new FindSubmissionById(id));
      const collectionId = dto.collectionId || entity.collectionId;
      const collectionVersionId = dto.collectionVersionId || entity.collectionVersionId;
      if (dto.collectionId || dto.collectionVersionId) {
        await validateSubmissionRelations(
          collectionId,
          collectionVersionId,
          this.collectionRepository,
          this.versionRepository
        );
      }
      return await this.repository.save(
        this.repository.merge(entity, {
          ...dto,
          clientCreatedAt: dto.clientCreatedAt ? new Date(dto.clientCreatedAt) : undefined
        })
      );
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) throw error;
      this.logger.error(
        `Update submission failed id="${id}": ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException('Mise à jour de la soumission impossible');
    }
  }
}
