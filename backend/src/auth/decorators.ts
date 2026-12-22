import {
  createParamDecorator,
  SetMetadata,
  type ExecutionContext,
} from '@nestjs/common';
import type { Role } from '../generated/prisma/enums.js';
import type { AuthUser } from './auth-user.js';

export const IS_PUBLIC = 'orx:isPublic';
export const ROLES = 'orx:roles';

/** Every route needs a signed-in user unless it is marked @Public(). */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** Restricts a route to the given roles (on top of being signed in). */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES, roles);

export type RequestWithUser = {
  user?: AuthUser;
  headers: Record<string, unknown>;
};

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const user = ctx.switchToHttp().getRequest<RequestWithUser>().user;
    if (!user) throw new Error('CurrentUser used on a public route');
    return user;
  },
);
