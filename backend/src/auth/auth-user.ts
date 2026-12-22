import type { Role } from '../generated/prisma/enums.js';

/** The signed-in user, as read from the access token. */
export type AuthUser = { id: string; role: Role };
