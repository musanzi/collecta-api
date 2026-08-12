import { Query } from '@nestjs/cqrs';
import { IMobileAuthResponse } from '../../interfaces';

export class MobileSignIn extends Query<IMobileAuthResponse> {
  constructor(
    public readonly email: string,
    public readonly password: string
  ) {
    super();
  }
}
