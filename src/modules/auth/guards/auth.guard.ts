import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QueryBus } from '@nestjs/cqrs';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { FindUserById } from '@/modules/users/queries';
import { IS_PUBLIC_KEY } from '../decorators';
import { Request } from 'express';
import { IMobileAccessTokenPayload } from '../interfaces';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly queryBus: QueryBus
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic =
      this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [ctx.getHandler(), ctx.getClass()]) || false;
    const req = ctx.switchToHttp().getRequest<Request>();

    if (isPublic) return true;

    const authorization = req.get('authorization');
    if (!authorization) return req.isAuthenticated();

    const [scheme, token, ...extraParts] = authorization.trim().split(/\s+/);
    if (scheme.toLowerCase() !== 'bearer' || !token || extraParts.length > 0) {
      throw new UnauthorizedException();
    }

    try {
      const payload = await this.jwtService.verifyAsync<IMobileAccessTokenPayload>(token, {
        secret: this.configService.getOrThrow('JWT_AUTH_SECRET')
      });

      if (payload.tokenType !== 'access' || !payload.sub) throw new UnauthorizedException();

      req.user = await this.queryBus.execute(new FindUserById(payload.sub));
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}
