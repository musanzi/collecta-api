import { BadRequestException, ConflictException, Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Collection } from '@/modules/collections/entities';
import { CollectionVersion } from '../../entities';
import { FindCollectionVersionById } from '../../queries';
import { UpdateCollectionVersion } from '../impl';

@CommandHandler(UpdateCollectionVersion)
export class UpdateCollectionVersionHandler implements ICommandHandler<UpdateCollectionVersion, CollectionVersion> {
  private readonly logger = new Logger(UpdateCollectionVersionHandler.name);

  constructor(
    @InjectRepository(CollectionVersion) private readonly repository: Repository<CollectionVersion>,
    @InjectRepository(Collection) private readonly collectionRepository: Repository<Collection>,
    private readonly queryBus: QueryBus
  ) {}

  async execute({ id, dto }: UpdateCollectionVersion): Promise<CollectionVersion> {
    try {
      const entity = await this.queryBus.execute<FindCollectionVersionById, CollectionVersion>(
        new FindCollectionVersionById(id)
      );
      const collectionId = dto.collectionId || entity.collectionId;
      const version = dto.version || entity.version;
      if (dto.collectionId && !(await this.collectionRepository.exists({ where: { id: dto.collectionId } }))) {
        throw new NotFoundException('Collection introuvable');
      }
      if (await this.repository.exists({ where: { collectionId, version, id: Not(id) } })) {
        throw new ConflictException('Cette version existe déjà pour la collection');
      }
      return await this.repository.save(
        this.repository.merge(entity, {
          ...dto,
          publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : undefined
        })
      );
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) throw error;
      this.logger.error(
        `Update collection version failed id="${id}": ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException('Mise à jour de la version impossible');
    }
  }
}
