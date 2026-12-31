import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { AppConfig } from '../config/app-config.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SMS_SENDER, type SmsSender } from './sms/sms-sender.js';

export const INVALID_CODE_MESSAGE =
  'That code is wrong or has expired. Request a new code.';

/** One-time sign-in codes sent by SMS. Only a keyed hash is stored. */
@Injectable()
export class OtpService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
    @Inject(SMS_SENDER) private readonly sms: SmsSender,
  ) {}

  /** Sends a new code to `phone` (E.164). Older unused codes stop working. */
  async request(
    phone: string,
  ): Promise<{ expiresInSeconds: number; resendInSeconds: number }> {
    const ttl = this.config.get('OTP_TTL_SECONDS');
    const resend = this.config.get('OTP_RESEND_SECONDS');
    const now = new Date();

    const latest = await this.prisma.otpChallenge.findFirst({
      where: { phone },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    });
    if (latest) {
      const waitMs = latest.createdAt.getTime() + resend * 1000 - now.getTime();
      if (waitMs > 0) {
        throw new HttpException(
          {
            statusCode: HttpStatus.TOO_MANY_REQUESTS,
            message: 'A code was sent recently. Wait before asking again.',
            retryAfterSeconds: Math.ceil(waitMs / 1000),
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    }

    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');

    await this.prisma.$transaction([
      this.prisma.otpChallenge.updateMany({
        where: { phone, consumedAt: null },
        data: { consumedAt: now },
      }),
      this.prisma.otpChallenge.create({
        data: {
          phone,
          codeHash: this.hash(phone, code),
          expiresAt: new Date(now.getTime() + ttl * 1000),
        },
      }),
    ]);

    const minutes = Math.max(1, Math.round(ttl / 60));
    await this.sms.send(
      phone,
      `${code} is your Smart Market code. It expires in ${minutes} minutes. Never share it.`,
    );

    return { expiresInSeconds: ttl, resendInSeconds: resend };
  }

  /**
   * Checks a code and uses it up. Every failure gives the same message so the
   * response never reveals whether a code exists for the phone.
   */
  async verify(phone: string, code: string): Promise<void> {
    const now = new Date();
    const challenge = await this.prisma.otpChallenge.findFirst({
      where: { phone, consumedAt: null, expiresAt: { gt: now } },
      orderBy: { createdAt: 'desc' },
    });
    if (!challenge) throw new UnauthorizedException(INVALID_CODE_MESSAGE);

    // Count the attempt first, and only while under the limit, so parallel
    // guesses can't get past OTP_MAX_ATTEMPTS.
    const counted = await this.prisma.otpChallenge.updateMany({
      where: {
        id: challenge.id,
        consumedAt: null,
        attempts: { lt: this.config.get('OTP_MAX_ATTEMPTS') },
      },
      data: { attempts: { increment: 1 } },
    });
    if (counted.count === 0)
      throw new UnauthorizedException(INVALID_CODE_MESSAGE);

    if (!this.matches(this.hash(phone, code), challenge.codeHash)) {
      throw new UnauthorizedException(INVALID_CODE_MESSAGE);
    }

    // Use it up; if a parallel request got there first, this one fails.
    const consumed = await this.prisma.otpChallenge.updateMany({
      where: { id: challenge.id, consumedAt: null },
      data: { consumedAt: now },
    });
    if (consumed.count === 0)
      throw new UnauthorizedException(INVALID_CODE_MESSAGE);
  }

  private hash(phone: string, code: string): string {
    return createHmac('sha256', this.config.get('OTP_PEPPER'))
      .update(`${phone}:${code}`)
      .digest('hex');
  }

  private matches(a: string, b: string): boolean {
    const ab = Buffer.from(a, 'hex');
    const bb = Buffer.from(b, 'hex');
    return ab.length === bb.length && timingSafeEqual(ab, bb);
  }
}
