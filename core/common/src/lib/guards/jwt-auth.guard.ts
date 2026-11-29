import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { IS_OPTIONAL_AUTH_KEY } from '../decorators/optional-auth.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  override async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    if (this.isOptional(context)) {
      try {
        await super.canActivate(context);
      } catch {
        // Anonymous or invalid token — continue without a user
      }
      return true;
    }

    return (await super.canActivate(context)) as boolean;
  }

  override handleRequest<TUser = unknown>(
    err: Error | null,
    user: TUser,
    _info?: unknown,
    context?: ExecutionContext,
  ): TUser {
    if (err || !user) {
      if (context && this.isOptional(context)) return undefined as TUser;
      throw err ?? new UnauthorizedException('Invalid or expired token');
    }
    return user;
  }

  private isOptional(context: ExecutionContext): boolean {
    return !!this.reflector.getAllAndOverride<boolean>(IS_OPTIONAL_AUTH_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
  }
}
