/**
 * Dispatch, the driver app and tracking end to end against a real database:
 * admin adds a driver and puts paid orders on a trip, the driver starts it,
 * shares GPS, delivers one stop with the customer's code and fails another,
 * and customers see only what is theirs to see.
 */
import {
  kigaliToday,
  toDateString,
  addDays,
} from '../src/recurring/schedule.js';
import {
  bearer,
  createTestApp,
  noTestDb,
  type Session,
  type TestApp,
} from './helpers.js';

type Stop = {
  id: string;
  position: number;
  outcome: string | null;
  failReason: string | null;
  codeChecked: boolean;
  order: {
    id: string;
    number: string;
    deliveryStatus: string;
    itemCount: number;
    customerName: string | null;
  };
};
type Run = {
  id: string;
  date: string;
  status: string;
  stops: Stop[];
  lastLocation: { lat: number; lng: number } | null;
};
type Tracking = {
  deliveryStatus: string;
  status: string;
  deliveryCode: string | null;
  timeline: { key: string; done: boolean }[];
  driver: { name: string | null; phone: string } | null;
  trip: {
    state: string;
    stopsBefore: number;
    position: { lat: number; lng: number } | null;
  } | null;
  failReason: string | null;
};

describe.skipIf(noTestDb)('dispatch and tracking (e2e)', () => {
  let t: TestApp;
  let admin: Session;
  let driver: Session;
  let ana: Session;
  let ben: Session;
  let zoneId: string;
  let productId: string;
  let anaOrder: string;
  let benOrder: string;
  /** Ana's second order, not paid. */
  let unpaidOrder: string;
  let run: Run;
  const today = toDateString(kigaliToday(new Date()));
  const as = (s: Session) => bearer(s);

  const placeOrder = async (who: Session, key: string, pay: boolean) => {
    await t
      .http()
      .put(`/v1/basket/items/${productId}`)
      .set(as(who))
      .send({ quantity: 2 })
      .expect(200);
    const order = await t
      .http()
      .post('/v1/checkout')
      .set(as(who))
      .set('Idempotency-Key', key)
      .send({ zoneId, address: 'KG 11 Ave, house 24' })
      .expect(200);
    if (pay) {
      const payment = await t
        .http()
        .post(`/v1/orders/${order.body.id}/payments`)
        .set(as(who))
        .send({ method: 'mtn_momo', phone: '0788111222' })
        .expect(200);
      await t
        .http()
        .post(`/v1/payments/${payment.body.id}/refresh`)
        .set(as(who))
        .expect(200);
    }
    return order.body.id as string;
  };

  const track = async (who: Session, orderId: string) =>
    (
      await t
        .http()
        .get(`/v1/orders/${orderId}/tracking`)
        .set(as(who))
        .expect(200)
    ).body as Tracking;

  const code = async (orderId: string) =>
    (await t.prisma.order.findUniqueOrThrow({ where: { id: orderId } }))
      .deliveryCode!;

  beforeAll(async () => {
    t = await createTestApp();
    admin = await t.signInAdmin('+250788000001');
    ana = await t.signIn('+250788111001');
    ben = await t.signIn('+250788111002');

    const supplier = await t
      .http()
      .post('/v1/admin/suppliers')
      .set(as(admin))
      .send({ name: 'Kimironko wholesale' })
      .expect(201);
    const category = await t
      .http()
      .post('/v1/admin/categories')
      .set(as(admin))
      .send({ slug: 'pantry', name: 'Pantry' })
      .expect(201);
    const product = await t
      .http()
      .post('/v1/admin/products')
      .set(as(admin))
      .send({
        slug: 'rice',
        name: 'Rice',
        unit: '5 kg',
        priceRwf: 7500,
        categoryId: category.body.id,
        supplierId: supplier.body.id,
      })
      .expect(201);
    productId = product.body.id;
    const zone = await t
      .http()
      .post('/v1/admin/delivery-zones')
      .set(as(admin))
      .send({ name: 'Kigali: Gasabo', feeRwf: 1500 })
      .expect(201);
    zoneId = zone.body.id;

    anaOrder = await placeOrder(ana, 'dispatch-ana-0001', true);
    benOrder = await placeOrder(ben, 'dispatch-ben-0001', true);
    unpaidOrder = await placeOrder(ana, 'dispatch-ana-unpaid', false);
  });
  afterAll(async () => {
    await t?.app.close();
  });

  it('admin adds a driver, who signs in with the driver role', async () => {
    const added = await t
      .http()
      .post('/v1/admin/drivers')
      .set(as(admin))
      .send({ phone: '0788555666', name: 'Jean Bosco' })
      .expect(200);
    expect(added.body).toMatchObject({
      name: 'Jean Bosco',
      phone: '+250788555666',
      onTrip: false,
    });
    await t
      .http()
      .post('/v1/admin/drivers')
      .set(as(admin))
      .send({ phone: '0788000001', name: 'Admin' })
      .expect(409);

    driver = await t.signIn('+250788555666');
    expect(driver.user.role).toBe('driver');
    const list = await t
      .http()
      .get('/v1/admin/drivers')
      .set(as(admin))
      .expect(200);
    expect(list.body).toHaveLength(1);
  });

  it('keeps each area to its role', async () => {
    await t.http().get('/v1/admin/dispatch').set(as(ana)).expect(403);
    await t.http().get('/v1/admin/dispatch').set(as(driver)).expect(403);
    await t.http().get('/v1/driver/runs').set(as(ana)).expect(403);
    await t.http().get('/v1/driver/runs').set(as(admin)).expect(403);
    await t
      .http()
      .get(`/v1/orders/${anaOrder}/tracking`)
      .set(as(ben))
      .expect(404);
  });

  it('the board lists only paid orders', async () => {
    const board = await t
      .http()
      .get('/v1/admin/dispatch')
      .set(as(admin))
      .expect(200);
    expect(board.body.date).toBe(today);
    const ids = (board.body.ready as { id: string }[]).map((o) => o.id).sort();
    expect(ids).toEqual([anaOrder, benOrder].sort());
    expect(board.body.ready[0]).toMatchObject({
      itemCount: 2,
      zoneName: 'Kigali: Gasabo',
    });
  });

  it('admin puts orders on a trip, and can reorder it before it starts', async () => {
    const yesterday = toDateString(addDays(kigaliToday(new Date()), -1));
    await t
      .http()
      .post('/v1/admin/delivery-runs')
      .set(as(admin))
      .send({ driverId: driver.user.id, date: yesterday, orderIds: [anaOrder] })
      .expect(400);
    await t
      .http()
      .post('/v1/admin/delivery-runs')
      .set(as(admin))
      .send({ driverId: driver.user.id, date: today, orderIds: [unpaidOrder] })
      .expect(409);
    await t
      .http()
      .post('/v1/admin/delivery-runs')
      .set(as(admin))
      .send({ driverId: admin.user.id, date: today, orderIds: [anaOrder] })
      .expect(400);

    const created = await t
      .http()
      .post('/v1/admin/delivery-runs')
      .set(as(admin))
      .send({
        driverId: driver.user.id,
        date: today,
        orderIds: [anaOrder, benOrder],
      })
      .expect(200);
    run = created.body;
    expect(run.status).toBe('planned');
    expect(run.stops.map((s) => s.order.id)).toEqual([anaOrder, benOrder]);
    expect(run.stops[0].order.deliveryStatus).toBe('assigned');

    // The same order can't be on two trips.
    await t
      .http()
      .post('/v1/admin/delivery-runs')
      .set(as(admin))
      .send({ driverId: driver.user.id, date: today, orderIds: [anaOrder] })
      .expect(409);

    const reordered = await t
      .http()
      .put(`/v1/admin/delivery-runs/${run.id}/stops`)
      .set(as(admin))
      .send({ orderIds: [benOrder, anaOrder] })
      .expect(200);
    expect(
      (reordered.body as Run).stops.map((s) => [s.position, s.order.id]),
    ).toEqual([
      [1, benOrder],
      [2, anaOrder],
    ]);
    run = reordered.body;

    const tracking = await track(ana, anaOrder);
    expect(tracking.deliveryStatus).toBe('assigned');
    expect(tracking.deliveryCode).toMatch(/^\d{4}$/);
    expect(tracking.trip).toEqual({
      state: 'not_started',
      stopsBefore: 1,
      position: null,
      lastSeenAt: null,
    });
    expect(tracking.driver).toBeNull();
  });

  it('the driver sees the trip and starts it; customers get their codes', async () => {
    const runs = await t
      .http()
      .get('/v1/driver/runs')
      .set(as(driver))
      .expect(200);
    expect((runs.body as Run[]).map((r) => r.id)).toEqual([run.id]);

    const ben1 = run.stops[0];
    await t
      .http()
      .post(`/v1/driver/stops/${ben1.id}/deliver`)
      .set(as(driver))
      .send({ code: '0000' })
      .expect(409);
    await t
      .http()
      .post('/v1/driver/locations')
      .set(as(driver))
      .send({
        runId: run.id,
        points: [
          { lat: -1.95, lng: 30.06, recordedAt: new Date().toISOString() },
        ],
      })
      .expect(409);

    const before = t.texts().length;
    const started = await t
      .http()
      .post(`/v1/driver/runs/${run.id}/start`)
      .set(as(driver))
      .expect(200);
    expect(started.body.status).toBe('on_trip');
    await t
      .http()
      .post(`/v1/driver/runs/${run.id}/start`)
      .set(as(driver))
      .expect(200); // a retry changes nothing

    const sms = t.texts().slice(before);
    expect(
      sms.filter((m) => m.message.includes('Give the driver this code')),
    ).toHaveLength(2);
    expect(sms.find((m) => m.to === '+250788111001')?.message).toContain(
      await code(anaOrder),
    );
    // Ben is the first stop: told the driver is heading to him.
    expect(sms.filter((m) => m.message.includes('heading to you'))).toEqual([
      expect.objectContaining({ to: '+250788111002' }),
    ]);

    await t
      .http()
      .put(`/v1/admin/delivery-runs/${run.id}/stops`)
      .set(as(admin))
      .send({ orderIds: [anaOrder] })
      .expect(409);
    await t
      .http()
      .delete(`/v1/admin/delivery-runs/${run.id}`)
      .set(as(admin))
      .expect(409);
  });

  it('GPS: only points from the trip count, and only the next customer sees them', async () => {
    const res = await t
      .http()
      .post('/v1/driver/locations')
      .set(as(driver))
      .send({
        runId: run.id,
        points: [
          { lat: -1.9, lng: 30.0, recordedAt: '2020-01-01T00:00:00Z' },
          {
            lat: -1.9441,
            lng: 30.0619,
            accuracyM: 8,
            recordedAt: new Date().toISOString(),
          },
        ],
      })
      .expect(200);
    expect(res.body).toEqual({ accepted: 1, dropped: 1 });
    await t
      .http()
      .post('/v1/driver/locations')
      .set(as(driver))
      .send({
        runId: run.id,
        points: [{ lat: 100, lng: 0, recordedAt: new Date().toISOString() }],
      })
      .expect(400);

    const ben1 = await track(ben, benOrder);
    expect(ben1.deliveryStatus).toBe('out_for_delivery');
    expect(ben1.trip).toMatchObject({
      state: 'next',
      stopsBefore: 0,
      position: { lat: -1.9441, lng: 30.0619 },
    });
    expect(ben1.driver).toEqual({
      id: driver.user.id,
      name: 'Jean',
      phone: '+250788555666',
    });

    const ana1 = await track(ana, anaOrder);
    expect(ana1.trip).toMatchObject({
      state: 'on_the_way',
      stopsBefore: 1,
      position: null,
    });

    const fleet = await t
      .http()
      .get('/v1/admin/fleet')
      .set(as(admin))
      .expect(200);
    expect(fleet.body[0].lastLocation).toMatchObject({
      lat: -1.9441,
      lng: 30.0619,
    });
  });

  it("delivers with the customer's code; the next customer is told", async () => {
    const stop = run.stops[0];
    await t
      .http()
      .post(`/v1/driver/stops/${stop.id}/arrive`)
      .set(as(driver))
      .expect(200);
    const wrong = (await code(benOrder)) === '1111' ? '2222' : '1111';
    await t
      .http()
      .post(`/v1/driver/stops/${stop.id}/deliver`)
      .set(as(driver))
      .send({ code: wrong })
      .expect(400);

    const before = t.texts().length;
    const done = await t
      .http()
      .post(`/v1/driver/stops/${stop.id}/deliver`)
      .set(as(driver))
      .send({ code: await code(benOrder) })
      .expect(200);
    expect(done.body.stops[0]).toMatchObject({
      outcome: 'delivered',
      codeChecked: true,
    });
    // Sent again from the offline queue: same answer, nothing new.
    await t
      .http()
      .post(`/v1/driver/stops/${stop.id}/deliver`)
      .set(as(driver))
      .send({ code: await code(benOrder) })
      .expect(200);
    await t
      .http()
      .post(`/v1/driver/stops/${stop.id}/fail`)
      .set(as(driver))
      .send({ reason: 'refused' })
      .expect(409);

    expect(t.texts().slice(before)).toEqual([
      expect.objectContaining({
        to: '+250788111001',
        message: expect.stringContaining('heading to you'),
      }),
    ]);

    const ben2 = await track(ben, benOrder);
    expect(ben2).toMatchObject({
      deliveryStatus: 'delivered',
      status: 'completed',
      deliveryCode: null,
      trip: null,
      driver: null,
    });
    expect(ben2.timeline.every((s) => s.done)).toBe(true);

    const ana2 = await track(ana, anaOrder);
    expect(ana2.trip).toMatchObject({ state: 'next', stopsBefore: 0 });
  });

  it('a failed stop says why; the trip finishes and the order goes back', async () => {
    await t
      .http()
      .post(`/v1/driver/runs/${run.id}/finish`)
      .set(as(driver))
      .expect(409);
    const stop = run.stops[1];
    await t
      .http()
      .post(`/v1/driver/stops/${stop.id}/fail`)
      .set(as(driver))
      .send({ reason: 'sleeping' })
      .expect(400);

    const before = t.texts().length;
    await t
      .http()
      .post(`/v1/driver/stops/${stop.id}/fail`)
      .set(as(driver))
      .send({ reason: 'customer_absent', note: 'Gate locked' })
      .expect(200);
    expect(t.texts().slice(before)).toEqual([
      expect.objectContaining({
        to: '+250788111001',
        message: expect.stringContaining("couldn't deliver"),
      }),
    ]);
    expect((await track(ana, anaOrder)).deliveryStatus).toBe('failed_attempt');

    const finished = await t
      .http()
      .post(`/v1/driver/runs/${run.id}/finish`)
      .set(as(driver))
      .expect(200);
    expect(finished.body.status).toBe('finished');
    const late = await t
      .http()
      .post('/v1/driver/locations')
      .set(as(driver))
      .send({
        runId: run.id,
        points: [
          { lat: -1.9, lng: 30.0, recordedAt: new Date().toISOString() },
        ],
      })
      .expect(200);
    expect(late.body).toEqual({ accepted: 0, dropped: 1 });

    const ana3 = await track(ana, anaOrder);
    expect(ana3).toMatchObject({
      deliveryStatus: 'returned',
      failReason: 'customer_absent',
      deliveryCode: null,
      trip: null,
    });

    // It's ready for another trip, which can be deleted before it starts.
    const board = await t
      .http()
      .get('/v1/admin/dispatch')
      .set(as(admin))
      .expect(200);
    expect((board.body.ready as { id: string }[]).map((o) => o.id)).toEqual([
      anaOrder,
    ]);
    const again = await t
      .http()
      .post('/v1/admin/delivery-runs')
      .set(as(admin))
      .send({ driverId: driver.user.id, date: today, orderIds: [anaOrder] })
      .expect(200);
    expect((await track(ana, anaOrder)).deliveryCode).toBe(
      await code(anaOrder),
    );
    await t
      .http()
      .delete(`/v1/admin/delivery-runs/${again.body.id}`)
      .set(as(admin))
      .expect(204);
    expect((await track(ana, anaOrder)).deliveryStatus).toBe('scheduled');
  });

  it('admin moves order status along; completed orders stay completed', async () => {
    await t
      .http()
      .patch(`/v1/admin/orders/${anaOrder}/status`)
      .set(as(admin))
      .send({ status: 'packed' })
      .expect(204);
    await t
      .http()
      .patch(`/v1/admin/orders/${anaOrder}/status`)
      .set(as(admin))
      .send({ status: 'completed' })
      .expect(400);
    await t
      .http()
      .patch(`/v1/admin/orders/${benOrder}/status`)
      .set(as(admin))
      .send({ status: 'packed' })
      .expect(409);
    const ana4 = await track(ana, anaOrder);
    expect(ana4.status).toBe('packed');
    expect(ana4.timeline.find((s) => s.key === 'preparing')?.done).toBe(true);
  });

  it('a driver with no open trips can be removed', async () => {
    await t
      .http()
      .delete(`/v1/admin/drivers/${driver.user.id as string}`)
      .set(as(admin))
      .expect(204);
    const list = await t
      .http()
      .get('/v1/admin/drivers')
      .set(as(admin))
      .expect(200);
    expect(list.body).toEqual([]);
  });
});
