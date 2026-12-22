import { BadRequestException, ConflictException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';

/** True when `e` is a unique-constraint violation. */
export function isUniqueViolation(e: unknown): boolean {
  return (
    e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002'
  );
}

/**
 * Turns database rule violations into clear 4xx answers; anything else is
 * rethrown as a server error.
 */
export function rethrowAsHttp(
  e: unknown,
  messages: { unique?: string; reference?: string } = {},
): never {
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === 'P2002') {
      throw new ConflictException(messages.unique ?? 'That already exists.');
    }
    if (e.code === 'P2003') {
      throw new BadRequestException(
        messages.reference ?? 'A linked record does not exist.',
      );
    }
  }
  throw e;
}
