import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CollectionVersion } from '../../entities';
import { FindCollectionVersionById } from '../../queries';
import { DeleteCollectionVersion } from '../impl';

@CommandHandler(DeleteCollectionVersion)
export class DeleteCollectionVersionHandler implements ICommandHandler<DeleteCollectionVersion, void> {
  private readonly logger = new Logger(DeleteCollectionVersionHandler.name);

  constructor(
    @InjectRepository(CollectionVersion) private readonly repository: Repository<CollectionVersion>,
    private readonly queryBus: QueryBus
  ) {}

  async execute({ id }: DeleteCollectionVersion): Promise<void> {
    try {
      await this.queryBus.execute(new FindCollectionVersionById(id));
      await this.repository.delete(id);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(
        `Delete collection version failed id="${id}": ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException('Suppression de la version impossible');
    }
  }
}
