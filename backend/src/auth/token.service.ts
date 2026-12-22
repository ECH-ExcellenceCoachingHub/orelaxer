import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import { AppConfig } from '../config/app-config.service.js';
import type { Role } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthUser } from './auth-user.js';

export type AccessTokenPayload = { sub: string; role: Role };

export type IssuedTokens = {
  accessToken: string;
  accessTokenExpiresIn: number;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
};

const INVALID_REFRESH = 'Your session has ended. Sign in again.';

/**
 * Access tokens: short-lived JWTs (HS256), checked without a database call.
 * Refresh tokens: random, stored only as SHA-256 hashes, rotated on every use.
 * Reusing a refresh token that was already rotated or revoked ends every
 * session of that user, since it means the token was copied.
 */
@Injectable()
export class TokenService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: AppConfig,
  ) {}

  async issue(user: AuthUser, userAgent?: string): Promise<IssuedTokens> {
    const accessTokenExpiresIn = this.config.get('ACCESS_TOKEN_TTL_SECONDS');
    const payload: AccessTokenPayload = { sub: user.id, role: user.role };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.get('JWT_ACCESS_SECRET'),
      algorithm: 'HS256',
      expiresIn: accessTokenExpiresIn,
    });

    const refreshToken = randomBytes(32).toString('base64url');
    const refreshTokenExpiresAt = new Date(
      Date.now() + this.config.get('REFRESH_TOKEN_TTL_DAYS') * 86_400_000,
    );
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(refreshToken),
        expiresAt: refreshTokenExpiresAt,
        userAgent: userAgent?.slice(0, 255),
      },
    });

    return {
      accessToken,
      accessTokenExpiresIn,
      refreshToken,
      refreshTokenExpiresAt,
    };
  }

  async verifyAccessToken(token: string): Promise<AuthUser> {
    const payload = await this.jwt.verifyAsync<AccessTokenPayload>(token, {
      secret: this.config.get('JWT_ACCESS_SECRET'),
      algorithms: ['HS256'],
    });
    return { id: payload.sub, role: payload.role };
  }

  /** Swaps a refresh token for a new pair. The old one stops working. */
  async rotate(
    refreshToken: string,
    userAgent?: string,
  ): Promise<IssuedTokens> {
    const now = new Date();
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256(refreshToken) },
      include: { user: { select: { id: true, role: true } } },
    });
    if (!stored) throw new UnauthorizedException(INVALID_REFRESH);

    if (stored.revokedAt) {
      await this.revokeAllForUser(stored.userId);
      throw new UnauthorizedException(INVALID_REFRESH);
    }
    if (stored.expiresAt <= now)
      throw new UnauthorizedException(INVALID_REFRESH);

    const revoked = await this.prisma.refreshToken.updateMany({
      where: { id: stored.id, revokedAt: null },
      data: { revokedAt: now },
    });
    if (revoked.count === 0) {
      // Used twice at the same moment: treat as reuse.
      await this.revokeAllForUser(stored.userId);
      throw new UnauthorizedException(INVALID_REFRESH);
    }

    return this.issue(stored.user, userAgent);
  }

  /** Signs out one session. Unknown or already revoked tokens are ignored. */
  async revoke(refreshToken: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: sha256(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}
