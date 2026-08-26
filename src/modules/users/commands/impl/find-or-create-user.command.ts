import { CreateUserDto } from './../../dto/create-user.dto';
import { Command } from '@nestjs/cqrs';
import { IUserResponse } from '../../interfaces';

export class FindOrCreateUser extends Command<IUserResponse> {
  constructor(public readonly createUserDto: CreateUserDto) {
    super();
  }
}
