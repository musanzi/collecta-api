import { BadRequestException, ConflictException, Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Collection } from '../../entities';
import { CreateCollection } from '../impl';

@CommandHandler(CreateCollection)
export class CreateCollectionHandler implements ICommandHandler<CreateCollection, Collection> {
  private readonly logger = new Logger(CreateCollectionHandler.name);

  constructor(
    @InjectRepository(Collection)
    private readonly repository: Repository<Collection>
  ) {}

  async execute({ dto, createdById }: CreateCollection): Promise<Collection> {
    try {
      return await this.repository.save(this.repository.create({ ...dto, createdById }));
    } catch (error) {
      if (error instanceof QueryFailedError && error.driverError?.code === '23505') {
        throw new ConflictException('Une collection avec ce slug existe déjà');
      }
      this.logger.error(
        `Create collection failed slug="${dto.slug || dto.name}": ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException('Création de la collection impossible');
    }
  }
}
