import { Command } from '@nestjs/cqrs';
import { User } from '@/modules/users/entities/user.entity';
import { IUserResponse } from '@/modules/users/interfaces';
import { UpdateUserDto } from '@/modules/users/dto/update-user.dto';

export class UpdateProfile extends Command<IUserResponse> {
  constructor(
    public readonly currentUser: User,
    public readonly updateUserDto: UpdateUserDto
  ) {
    super();
  }
}
