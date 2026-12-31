/**
 * Boots the whole app without a database: checks the wiring (dependency
 * injection, guards, validation, routes, OpenAPI) that needs no data.
 * The database flow itself is covered by test/auth.e2e-spec.ts.
 */
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { TEST_ENV } from './testing/test-config.js';

describe('app wiring', () => {
  let app: INestApplication<App>;
  let openapi: { paths: Record<string, unknown> };

  beforeAll(async () => {
    Object.assign(process.env, TEST_ENV);
    // Imported after the environment is set: config is validated on import.
    const { AppModule } = await import('./app.module.js');
    const { buildOpenApi, configureApp } = await import('./setup.js');

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    configureApp(app);
    await app.init();
    openapi = buildOpenApi(app);
  });

  afterAll(async () => {
    await app?.close();
  });

  const http = () => request(app.getHttpServer());

  it('answers the liveness check without signing in', async () => {
    await http().get('/health').expect(200, { status: 'ok' });
  });

  it('requires a signed-in user by default', async () => {
    await http().get('/v1/me').expect(401);
    await http()
      .get('/v1/me')
      .set('Authorization', 'Bearer not-a-token')
      .expect(401);
  });

  it('validates input before reaching the database', async () => {
    await http()
      .post('/v1/auth/otp/request')
      .send({ phone: '+254700000000' })
      .expect(400);
    await http()
      .post('/v1/auth/otp/request')
      .send({ phone: '0788123456', extra: 'field' })
      .expect(400);
    await http()
      .post('/v1/auth/otp/verify')
      .send({ phone: '0788123456', code: '12ab' })
      .expect(400);
  });

  it('sets security headers', async () => {
    const res = await http().get('/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('describes every route in the OpenAPI document', () => {
    expect(Object.keys(openapi.paths).sort()).toEqual([
      '/health',
      '/health/ready',
      '/v1/admin/announcements',
      '/v1/admin/categories',
      '/v1/admin/categories/{id}',
      '/v1/admin/delivery-runs',
      '/v1/admin/delivery-runs/{id}',
      '/v1/admin/delivery-runs/{id}/stops',
      '/v1/admin/delivery-zones',
      '/v1/admin/delivery-zones/{id}',
      '/v1/admin/dispatch',
      '/v1/admin/drivers',
      '/v1/admin/drivers/{id}',
      '/v1/admin/fleet',
      '/v1/admin/orders',
      '/v1/admin/orders/{id}/status',
      '/v1/admin/products',
      '/v1/admin/products/{id}',
      '/v1/admin/products/{id}/announcement',
      '/v1/admin/products/{id}/image',
      '/v1/admin/products/{id}/media/order',
      '/v1/admin/products/{id}/media/photos',
      '/v1/admin/products/{id}/media/video-upload',
      '/v1/admin/products/{id}/media/videos',
      '/v1/admin/products/{id}/media/{mediaId}',
      '/v1/admin/products/{id}/sizes',
      '/v1/admin/recurring-baskets',
      '/v1/admin/recurring/run',
      '/v1/admin/settings',
      '/v1/admin/site-photos/{key}',
      '/v1/admin/suppliers',
      '/v1/admin/suppliers/{id}',
      '/v1/admin/suppliers/{id}/{image}',
      '/v1/admin/web-orders',
      '/v1/admin/web-orders/{id}',
      '/v1/auth/firebase',
      '/v1/auth/logout',
      '/v1/auth/methods',
      '/v1/auth/otp/request',
      '/v1/auth/otp/verify',
      '/v1/auth/refresh',
      '/v1/auth/report',
      '/v1/basket',
      '/v1/basket/items/{productId}',
      '/v1/categories',
      '/v1/checkout',
      '/v1/delivery-zones',
      '/v1/devices',
      '/v1/driver/locations',
      '/v1/driver/runs',
      '/v1/driver/runs/{id}',
      '/v1/driver/runs/{id}/finish',
      '/v1/driver/runs/{id}/start',
      '/v1/driver/stops/{id}/arrive',
      '/v1/driver/stops/{id}/deliver',
      '/v1/driver/stops/{id}/fail',
      '/v1/me',
      '/v1/me/devices',
      '/v1/me/notifications',
      '/v1/notifications',
      '/v1/orders',
      '/v1/orders/{id}',
      '/v1/orders/{id}/cancel',
      '/v1/orders/{id}/payments',
      '/v1/orders/{id}/tracking',
      '/v1/payments/itecpay/callback',
      '/v1/payments/{id}/refresh',
      '/v1/products',
      '/v1/products/{slug}',
      '/v1/recurring-baskets',
      '/v1/recurring-baskets/{id}',
      '/v1/recurring-baskets/{id}/cancel',
      '/v1/recurring-baskets/{id}/pause',
      '/v1/recurring-baskets/{id}/resume',
      '/v1/recurring-deliveries/{id}/items',
      '/v1/recurring-deliveries/{id}/skip',
      '/v1/settings',
      '/v1/site-photos',
      '/v1/stores',
      '/v1/stores/{slug}',
      '/v1/web-orders',
    ]);
  });

  it('keeps admin and customer routes behind sign-in', async () => {
    await http().get('/v1/admin/orders').expect(401);
    await http().get('/v1/basket').expect(401);
    await http().post('/v1/checkout').send({}).expect(401);
    await http().get('/v1/recurring-baskets').expect(401);
    await http().post('/v1/admin/recurring/run').expect(401);
    await http().get('/v1/driver/runs').expect(401);
    await http().get('/v1/admin/dispatch').expect(401);
  });
});
