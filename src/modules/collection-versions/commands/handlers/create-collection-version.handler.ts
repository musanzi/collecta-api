import { BadRequestException, ConflictException, Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Collection } from '@/modules/collections/entities';
import { CollectionVersion } from '../../entities';
import { CreateCollectionVersion } from '../impl';

@CommandHandler(CreateCollectionVersion)
export class CreateCollectionVersionHandler implements ICommandHandler<CreateCollectionVersion, CollectionVersion> {
  private readonly logger = new Logger(CreateCollectionVersionHandler.name);

  constructor(
    @InjectRepository(CollectionVersion) private readonly repository: Repository<CollectionVersion>,
    @InjectRepository(Collection) private readonly collectionRepository: Repository<Collection>
  ) {}

  async execute({ dto }: CreateCollectionVersion): Promise<CollectionVersion> {
    try {
      if (!(await this.collectionRepository.exists({ where: { id: dto.collectionId } }))) {
        throw new NotFoundException('Collection introuvable');
      }
      if (await this.repository.exists({ where: { collectionId: dto.collectionId, version: dto.version } })) {
        throw new ConflictException('Cette version existe déjà pour la collection');
      }
      const entity = this.repository.create({
        ...dto,
        publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : undefined
      });
      return await this.repository.save(entity);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) throw error;
      this.logger.error(`Create collection version failed: ${error instanceof Error ? error.message : String(error)}`);
      throw new BadRequestException('Création de la version impossible');
    }
  }
}
