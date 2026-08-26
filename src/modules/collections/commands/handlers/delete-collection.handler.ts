import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Collection } from '../../entities';
import { FindCollectionById } from '../../queries';
import { DeleteCollection } from '../impl';

@CommandHandler(DeleteCollection)
export class DeleteCollectionHandler implements ICommandHandler<DeleteCollection, void> {
  private readonly logger = new Logger(DeleteCollectionHandler.name);

  constructor(
    @InjectRepository(Collection)
    private readonly repository: Repository<Collection>,
    private readonly queryBus: QueryBus
  ) {}

  async execute({ id }: DeleteCollection): Promise<void> {
    try {
      await this.queryBus.execute(new FindCollectionById(id));
      await this.repository.delete(id);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(
        `Delete collection failed id="${id}": ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException('Suppression de la collection impossible');
    }
  }
}
