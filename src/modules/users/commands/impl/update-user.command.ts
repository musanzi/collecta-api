import { Command } from '@nestjs/cqrs';
import { IUserResponse } from '../../interfaces';
import { UpdateUserDto } from '../../dto/update-user.dto';

export class UpdateUser extends Command<IUserResponse> {
  constructor(
    public readonly id: string,
    public readonly updateUserDto: UpdateUserDto
  ) {
    super();
  }
}
