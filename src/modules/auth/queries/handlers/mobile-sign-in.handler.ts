import { ConfigService } from '@nestjs/config';
import { IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { JwtService } from '@nestjs/jwt';
import { IMobileAuthResponse } from '../../interfaces';
import { MobileSignIn, ValidateCredentials } from '../impl';

@QueryHandler(MobileSignIn)
export class MobileSignInHandler implements IQueryHandler<MobileSignIn, IMobileAuthResponse> {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async execute(query: MobileSignIn): Promise<IMobileAuthResponse> {
    const user = await this.queryBus.execute(new ValidateCredentials(query.email, query.password));
    const payload = { sub: user.id };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow('JWT_AUTH_SECRET'),
      expiresIn: this.configService.get('JWT_AUTH_TOKEN_EXPIRES_IN', '30d')
    });

    return { accessToken, user };
  }
}
