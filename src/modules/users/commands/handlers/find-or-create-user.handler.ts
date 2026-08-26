import { BadRequestException, Logger } from '@nestjs/common';
import { CommandBus, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { IUserResponse } from '../../interfaces';
import { CreateUser, FindOrCreateUser, UpdateUser } from '../impl';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';

@CommandHandler(FindOrCreateUser)
export class FindOrCreateUserHandler implements ICommandHandler<FindOrCreateUser, IUserResponse> {
  private readonly logger = new Logger(FindOrCreateUserHandler.name);

  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
    private readonly commandBus: CommandBus
  ) {}

  async execute(command: FindOrCreateUser): Promise<IUserResponse> {
    const { createUserDto } = command;

    try {
      const existingUser = await this.repository.findOne({
        where: { email: createUserDto.email },
        relations: ['roles']
      });

      if (existingUser) {
        return this.commandBus.execute(
          new UpdateUser(existingUser.id, {
            ...createUserDto,
            avatar: existingUser.avatar ? undefined : createUserDto.avatar
          })
        );
      }

      return await this.commandBus.execute(new CreateUser(createUserDto));
    } catch (error) {
      this.logger.error(
        `Find or create user failed email="${createUserDto.email}": ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException('Requête invalide');
    }
  }
}
