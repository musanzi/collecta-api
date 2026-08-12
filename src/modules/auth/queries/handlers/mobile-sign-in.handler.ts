import { ConfigService } from '@nestjs/config';
import { IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { IMobileAuthResponse, IMobileAccessTokenPayload } from '../../interfaces';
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
    const payload: IMobileAccessTokenPayload = { sub: user.id, tokenType: 'access' };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow('JWT_AUTH_SECRET'),
      expiresIn: this.configService.get<JwtSignOptions['expiresIn']>('JWT_AUTH_TOKEN_EXPIRES_IN', '30d')
    });

    return { accessToken, user };
  }
}
