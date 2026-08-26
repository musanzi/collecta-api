import { BadRequestException, ConflictException, Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Collection } from '../../entities';
import { FindCollectionById } from '../../queries';
import { UpdateCollection } from '../impl';

@CommandHandler(UpdateCollection)
export class UpdateCollectionHandler implements ICommandHandler<UpdateCollection, Collection> {
  private readonly logger = new Logger(UpdateCollectionHandler.name);

  constructor(
    @InjectRepository(Collection)
    private readonly repository: Repository<Collection>,
    private readonly queryBus: QueryBus
  ) {}

  async execute({ id, dto }: UpdateCollection): Promise<Collection> {
    try {
      const collection = await this.queryBus.execute<FindCollectionById, Collection>(new FindCollectionById(id));
      return await this.repository.save(this.repository.merge(collection, dto));
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      if (error instanceof QueryFailedError && error.driverError?.code === '23505') {
        throw new ConflictException('Une collection avec ce slug existe déjà');
      }
      this.logger.error(
        `Update collection failed id="${id}": ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException('Mise à jour de la collection impossible');
    }
  }
}
