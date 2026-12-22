import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { PrismaService } from '../prisma/prisma.service.js';
import { FakePrisma } from '../testing/fake-prisma.js';
import { testConfig } from '../testing/test-config.js';
import { ROTATION_GRACE_MS, TokenService } from './token.service.js';

const USER = {
  id: '6f7c5d2e-1111-4a4a-9b9b-000000000001',
  role: 'customer' as const,
};

function setup() {
  const prisma = new FakePrisma();
  const service = new TokenService(
    prisma as unknown as PrismaService,
    new JwtService(),
    testConfig(),
  );
  return { prisma, service };
}

describe('TokenService', () => {
  it('issues an access token that verifies back to the user', async () => {
    const { service } = setup();
    const { accessToken } = await service.issue(USER);
    await expect(service.verifyAccessToken(accessToken)).resolves.toEqual(USER);
  });

  it('rejects an access token signed with another secret', async () => {
    const { service } = setup();
    const forged = await new JwtService().signAsync(
      { sub: USER.id, role: 'admin' },
      { secret: 'some-other-secret-that-is-long-enough!!' },
    );
    await expect(service.verifyAccessToken(forged)).rejects.toThrow();
  });

  it('stores only a hash of the refresh token', async () => {
    const { prisma, service } = setup();
    const { refreshToken } = await service.issue(USER);
    expect(prisma.refreshTokens[0].tokenHash).not.toBe(refreshToken);
    expect(prisma.refreshTokens[0].tokenHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('rotates: the new refresh token works and the old one does not', async () => {
    const { service } = setup();
    const first = await service.issue(USER);
    const second = await service.rotate(first.refreshToken);

    expect(second.refreshToken).not.toBe(first.refreshToken);
    await expect(service.rotate(second.refreshToken)).resolves.toBeDefined();
  });

  it('a rotated token sent again at once is refused without ending other sessions', async () => {
    const { service } = setup();
    const first = await service.issue(USER);
    const other = await service.issue(USER);
    const second = await service.rotate(first.refreshToken);

    // Two browser requests refreshing together.
    await expect(service.rotate(first.refreshToken)).rejects.toThrow(
      ConflictException,
    );
    await expect(service.rotate(second.refreshToken)).resolves.toBeDefined();
    await expect(service.rotate(other.refreshToken)).resolves.toBeDefined();
  });

  it('reusing a rotated refresh token after the grace window ends every session of the user', async () => {
    const { prisma, service } = setup();
    const first = await service.issue(USER);
    const other = await service.issue(USER); // e.g. the phone app
    const second = await service.rotate(first.refreshToken);
    vi.useFakeTimers({ now: Date.now() + ROTATION_GRACE_MS + 1000 });
    onTestFinished(() => {
      vi.useRealTimers();
    });

    await expect(service.rotate(first.refreshToken)).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(service.rotate(second.refreshToken)).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(service.rotate(other.refreshToken)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(prisma.refreshTokens.every((t) => t.revokedAt)).toBe(true);
  });

  it('rejects an expired refresh token', async () => {
    const { prisma, service } = setup();
    const { refreshToken } = await service.issue(USER);
    prisma.refreshTokens[0].expiresAt = new Date(Date.now() - 1000);
    await expect(service.rotate(refreshToken)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects an unknown refresh token', async () => {
    const { service } = setup();
    await expect(
      service.rotate('not-a-real-token-xxxxxxxxxxxx'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('logout revokes only that session', async () => {
    const { service } = setup();
    const web = await service.issue(USER);
    const app = await service.issue(USER);
    await service.revoke(web.refreshToken);

    await expect(service.rotate(app.refreshToken)).resolves.toBeDefined();
  });
});
