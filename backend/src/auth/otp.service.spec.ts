import { HttpException, UnauthorizedException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import { FakePrisma } from '../testing/fake-prisma.js';
import { testConfig } from '../testing/test-config.js';
import { OtpService } from './otp.service.js';
import type { SmsSender } from './sms/sms-sender.js';

const PHONE = '+250788123456';

function setup(overrides: Parameters<typeof testConfig>[0] = {}) {
  const prisma = new FakePrisma();
  const sent: { to: string; message: string }[] = [];
  const sms: SmsSender = {
    send: (to, message) => {
      sent.push({ to, message });
      return Promise.resolve();
    },
  };
  const service = new OtpService(
    prisma as unknown as PrismaService,
    testConfig(overrides),
    sms,
  );
  const lastCode = () => /\b(\d{6})\b/.exec(sent.at(-1)!.message)![1];
  return { prisma, sent, service, lastCode };
}

describe('OtpService', () => {
  it('sends a 6-digit code and stores only a hash of it', async () => {
    const { prisma, sent, service, lastCode } = setup();
    await service.request(PHONE);

    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe(PHONE);
    const code = lastCode();
    expect(prisma.otps[0].codeHash).not.toContain(code);
    expect(prisma.otps[0].codeHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('accepts the right code once', async () => {
    const { service, lastCode } = setup();
    await service.request(PHONE);
    const code = lastCode();

    await expect(service.verify(PHONE, code)).resolves.toBeUndefined();
    await expect(service.verify(PHONE, code)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects a wrong code, and a code for another phone', async () => {
    const { service, lastCode } = setup();
    await service.request(PHONE);
    const code = lastCode();
    const wrong = code === '000000' ? '000001' : '000000';

    await expect(service.verify(PHONE, wrong)).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(service.verify('+250788000000', code)).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(service.verify(PHONE, code)).resolves.toBeUndefined();
  });

  it('locks the code after the maximum number of attempts, even if the right code follows', async () => {
    const { service, lastCode } = setup({ OTP_MAX_ATTEMPTS: '3' });
    await service.request(PHONE);
    const code = lastCode();
    const wrong = code === '000000' ? '000001' : '000000';

    for (let i = 0; i < 3; i++) {
      await expect(service.verify(PHONE, wrong)).rejects.toThrow(
        UnauthorizedException,
      );
    }
    await expect(service.verify(PHONE, code)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects an expired code', async () => {
    const { prisma, service, lastCode } = setup();
    await service.request(PHONE);
    prisma.otps[0].expiresAt = new Date(Date.now() - 1000);

    await expect(service.verify(PHONE, lastCode())).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('a new code replaces the previous one', async () => {
    const { service, lastCode } = setup();
    await service.request(PHONE);
    const first = lastCode();
    await service.request(PHONE);
    const second = lastCode();

    if (first !== second) {
      await expect(service.verify(PHONE, first)).rejects.toThrow(
        UnauthorizedException,
      );
    }
    await expect(service.verify(PHONE, second)).resolves.toBeUndefined();
  });

  it('makes the customer wait before sending another code', async () => {
    const { service } = setup({ OTP_RESEND_SECONDS: '60' });
    await service.request(PHONE);

    const err = await service.request(PHONE).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(HttpException);
    expect((err as HttpException).getStatus()).toBe(429);
  });
});
