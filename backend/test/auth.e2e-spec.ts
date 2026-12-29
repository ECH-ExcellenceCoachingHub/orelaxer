/**
 * Full sign-in flow against a real PostgreSQL database.
 * Needs TEST_DATABASE_URL (a database you don't mind being emptied);
 * `npm run test:e2e` applies the migrations to it first. Skipped without it.
 */
import {
  bearer,
  createTestApp,
  noTestDb,
  type Session,
  type TestApp,
} from './helpers.js';

describe.skipIf(noTestDb)('auth (e2e)', () => {
  let t: TestApp;
  const phone = '+250788555111';

  beforeAll(async () => {
    t = await createTestApp();
  });
  afterAll(async () => {
    await t?.app.close();
  });

  it('reports the database as ready', async () => {
    await t
      .http()
      .get('/health/ready')
      .expect(200, { status: 'ok', database: 'ok' });
  });

  it('says which sign-in to show, and keeps Firebase sign-in off', async () => {
    await t
      .http()
      .get('/v1/auth/methods')
      .expect(200, { signIn: 'sms', firebaseProjectId: null });
    await t
      .http()
      .post('/v1/auth/firebase')
      .send({ idToken: 'x'.repeat(40) })
      .expect(404);
  });

  it('rejects a non-Rwandan phone', async () => {
    await t
      .http()
      .post('/v1/auth/otp/request')
      .send({ phone: '+254700000000' })
      .expect(400);
  });

  it('signs up, completes the profile, refreshes, detects reuse and logs out', async () => {
    const requested = await t
      .http()
      .post('/v1/auth/otp/request')
      .send({ phone: '078 855 5111' })
      .expect(200);
    expect(requested.body).toMatchObject({ phone, expiresInSeconds: 300 });

    await t
      .http()
      .post('/v1/auth/otp/verify')
      .send({ phone, code: t.lastCode() === '000000' ? '000001' : '000000' })
      .expect(401);

    const session = await t
      .http()
      .post('/v1/auth/otp/verify')
      .send({ phone, code: t.lastCode() })
      .expect(200)
      .then((r) => r.body as Session);
    expect(session.needsOnboarding).toBe(true);
    expect(session.user).toMatchObject({ phone, role: 'customer', name: null });

    await t.http().get('/v1/me').expect(401);

    const updated = await t
      .http()
      .patch('/v1/me')
      .set(bearer(session))
      .send({ name: 'Aline Uwase', preferredLanguage: 'rw' })
      .expect(200);
    expect(updated.body).toMatchObject({
      name: 'Aline Uwase',
      preferredLanguage: 'rw',
    });

    // Unknown fields are refused, so a client can't set its own role.
    await t
      .http()
      .patch('/v1/me')
      .set(bearer(session))
      .send({ role: 'admin' })
      .expect(400);

    const rotated = await t
      .http()
      .post('/v1/auth/refresh')
      .send({ refreshToken: session.refreshToken })
      .expect(200)
      .then((r) => r.body as Session);

    // Sent again straight away (two tabs refreshing together): 409, and
    // the new session survives.
    await t
      .http()
      .post('/v1/auth/refresh')
      .send({ refreshToken: session.refreshToken })
      .expect(409);
    const next = await t
      .http()
      .post('/v1/auth/refresh')
      .send({ refreshToken: rotated.refreshToken })
      .expect(200)
      .then((r) => r.body as Session);

    // Once the grace window has passed, reuse ends every session.
    await t.prisma.refreshToken.updateMany({
      where: { rotatedAt: { not: null } },
      data: { rotatedAt: new Date(Date.now() - 5 * 60_000) },
    });
    await t
      .http()
      .post('/v1/auth/refresh')
      .send({ refreshToken: session.refreshToken })
      .expect(401);
    await t
      .http()
      .post('/v1/auth/refresh')
      .send({ refreshToken: next.refreshToken })
      .expect(401);

    // Signing in again works, and the account remembers the profile.
    const again = await t.signIn(phone);
    expect(again.needsOnboarding).toBe(false);

    await t
      .http()
      .post('/v1/auth/logout')
      .send({ refreshToken: again.refreshToken })
      .expect(204);
    await t
      .http()
      .post('/v1/auth/refresh')
      .send({ refreshToken: again.refreshToken })
      .expect(401);
  });

  it('deletes an account: the number starts afresh, old sessions end', async () => {
    const deleting = '+250788555222';
    const first = await t.signIn(deleting);
    const id = first.user.id as string;
    await t
      .http()
      .patch('/v1/me')
      .set(bearer(first))
      .send({ name: 'Delete Me' })
      .expect(200);

    await t.http().delete('/v1/me').set(bearer(first)).expect(204);
    await t
      .http()
      .post('/v1/auth/refresh')
      .send({ refreshToken: first.refreshToken })
      .expect(401);

    const again = await t.signIn(deleting);
    expect(again.needsOnboarding).toBe(true);
    expect(again.user.id).not.toBe(id);
    const gone = await t.prisma.user.findUniqueOrThrow({
      where: { id },
    });
    expect(gone).toMatchObject({
      name: null,
      phone: `deleted:${id}`,
    });
  });
});
