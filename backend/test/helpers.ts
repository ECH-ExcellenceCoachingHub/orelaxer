import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { SMS_SENDER } from '../src/auth/sms/sms-sender.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { configureApp } from '../src/setup.js';

// test/e2e-env.ts points DATABASE_URL at TEST_DATABASE_URL.
export const noTestDb = !process.env.TEST_DATABASE_URL;

export type Session = {
  accessToken: string;
  refreshToken: string;
  needsOnboarding: boolean;
  user: Record<string, unknown>;
};

export type TestApp = {
  app: INestApplication<App>;
  prisma: PrismaService;
  http: () => ReturnType<typeof request>;
  /** The last 6-digit code "sent" by SMS. */
  lastCode: () => string;
  signIn: (phone: string) => Promise<Session>;
  /** Signs in and gives the account the admin role. */
  signInAdmin: (phone: string) => Promise<Session>;
};

/** Boots the app against the test database, emptied first. */
export async function createTestApp(): Promise<TestApp> {
  const sent: string[] = [];
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(SMS_SENDER)
    .useValue({
      send: (_to: string, message: string) => {
        sent.push(message);
        return Promise.resolve();
      },
    })
    .compile();

  const app = moduleRef.createNestApplication<INestApplication<App>>({
    logger: ['error'],
  });
  configureApp(app);
  await app.init();

  const prisma = app.get(PrismaService);
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE payments, order_lines, orders, basket_items, products,
      categories, suppliers, delivery_zones, refresh_tokens, otp_challenges, users
    CASCADE`);

  const http = () => request(app.getHttpServer());
  const lastCode = () => /\b(\d{6})\b/.exec(sent.at(-1) ?? '')?.[1] ?? '';

  const signIn = async (phone: string): Promise<Session> => {
    await http().post('/v1/auth/otp/request').send({ phone }).expect(200);
    const res = await http()
      .post('/v1/auth/otp/verify')
      .send({ phone, code: lastCode() })
      .expect(200);
    return res.body as Session;
  };

  const signInAdmin = async (phone: string): Promise<Session> => {
    await signIn(phone);
    await prisma.user.update({ where: { phone }, data: { role: 'admin' } });
    return signIn(phone); // new token carries the admin role
  };

  return { app, prisma, http, lastCode, signIn, signInAdmin };
}

export function bearer(s: Session) {
  return { Authorization: `Bearer ${s.accessToken}` };
}
