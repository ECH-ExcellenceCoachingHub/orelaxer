import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { SMS_SENDER } from '../src/auth/sms/sms-sender.js';
import {
  MemoryPushSender,
  PUSH_SENDER,
} from '../src/notifications/push-sender.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { configureApp } from '../src/setup.js';
import {
  MemoryObjectStore,
  OBJECT_STORE,
} from '../src/storage/object-store.js';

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
  /** Every text "sent" so far, oldest first. */
  texts: () => { to: string; message: string }[];
  signIn: (phone: string) => Promise<Session>;
  /** Signs in and gives the account the admin role. */
  signInAdmin: (phone: string) => Promise<Session>;
  /** Uploaded files, kept in memory instead of S3. */
  files: MemoryObjectStore;
  /** Push notifications "sent". */
  pushes: MemoryPushSender;
};

/** Boots the app against the test database, emptied first. */
export async function createTestApp(): Promise<TestApp> {
  const sent: string[] = [];
  const outbox: { to: string; message: string }[] = [];
  const files = new MemoryObjectStore();
  const pushes = new MemoryPushSender();
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(OBJECT_STORE)
    .useValue(files)
    .overrideProvider(PUSH_SENDER)
    .useValue(pushes)
    .overrideProvider(SMS_SENDER)
    .useValue({
      send: (to: string, message: string) => {
        sent.push(message);
        outbox.push({ to, message });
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
    TRUNCATE TABLE driver_locations, delivery_stops, delivery_runs,
      recurring_delivery_items, recurring_deliveries,
      recurring_basket_items, recurring_baskets, payments, order_lines, orders,
      web_order_lines, web_orders, notifications, device_tokens, product_media,
      basket_items, products, categories, suppliers, delivery_zones,
      refresh_tokens, otp_challenges, users, site_photos
    CASCADE`);
  await prisma.appSettings.upsert({
    where: { id: 1 },
    create: { id: 1 },
    update: {
      weeklyBasketsEnabled: true,
      recurringCutoffHours: 48,
      reminderHours: 24,
      supportPhone: null,
      supportWhatsapp: null,
      supportEmail: null,
    },
  });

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

  const texts = () => [...outbox];
  return {
    app,
    prisma,
    http,
    lastCode,
    texts,
    signIn,
    signInAdmin,
    files,
    pushes,
  };
}

export function bearer(s: Session) {
  return { Authorization: `Bearer ${s.accessToken}` };
}
