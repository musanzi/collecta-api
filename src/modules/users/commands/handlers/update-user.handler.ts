import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { mapRoleIds } from '../../helpers';
import { User } from '../../entities/user.entity';
import { IUserResponse } from '../../interfaces';
import { FindUserById } from '../../queries';
import { UpdateUser } from '../impl';

@CommandHandler(UpdateUser)
export class UpdateUserHandler implements ICommandHandler<UpdateUser, IUserResponse> {
  private readonly logger = new Logger(UpdateUserHandler.name);

  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
    private readonly queryBus: QueryBus
  ) {}

  async execute(command: UpdateUser): Promise<IUserResponse> {
    const { id, updateUserDto } = command;

    try {
      const user = await this.repository.findOneOrFail({ where: { id }, relations: ['roles'] });

      const newUser = this.repository.merge(user, {
        ...updateUserDto,
        roles: updateUserDto.roles ? mapRoleIds(updateUserDto.roles) : undefined
      });

      const updatedUser = await this.repository.save(newUser);

      return this.queryBus.execute(new FindUserById(updatedUser.id));
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Update user failed id="${id}": ${error instanceof Error ? error.message : String(error)}`);
      throw new BadRequestException('Mise à jour impossible');
    }
  }
}
