/**
 * Repeating baskets end to end against a real database: admin sets delivery
 * days and deadlines, a customer plans a weekly basket, changes, skips and
 * pauses it, and the deadline run turns a delivery into an unpaid order.
 *
 * Deadlines are moved by editing `cutoff_at` directly, so the test never
 * waits for real time to pass.
 */
import {
  firstDeliveryDate,
  parseDate,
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

type Line = {
  productId: string;
  name: string;
  quantity: number;
  available: boolean;
};
type Delivery = {
  id: string;
  deliveryDate: string;
  cutoffAt: string;
  editable: boolean;
  status: string;
  customised: boolean;
  reason: string | null;
  leftOut: string[];
  items: Line[];
  estimate: { subtotalRwf: number; deliveryFeeRwf: number; totalRwf: number };
  order: {
    id: string;
    number: string;
    status: string;
    paymentStatus: string;
    deliveryStatus: string;
    totalRwf: number;
  } | null;
};
type Basket = {
  id: string;
  name: string;
  status: string;
  pausedUntil: string | null;
  deliveryDay: number;
  items: Line[];
  next: Delivery | null;
  past: Delivery[];
};
type Run = {
  ordered: number;
  skipped: number;
  missed: number;
  reminded: number;
  resumed: number;
};

const FRIDAY = 5;

describe.skipIf(noTestDb)('repeating baskets (e2e)', () => {
  let t: TestApp;
  let admin: Session;
  let customer: Session;
  let other: Session;
  let zoneId: string;
  let otherZoneId: string;
  let rice: string;
  let oil: string;
  let basket: Basket;

  const as = (s: Session) => bearer(s);
  const run = async (): Promise<Run> =>
    (await t.http().post('/v1/admin/recurring/run').set(as(admin)).expect(200))
      .body as Run;
  const reload = async (): Promise<Basket> =>
    (
      await t
        .http()
        .get(`/v1/recurring-baskets/${basket.id}`)
        .set(as(customer))
        .expect(200)
    ).body as Basket;
  /** Moves the upcoming delivery's deadline to `at`. */
  const deadlineAt = (at: Date) =>
    t.prisma.recurringDelivery.update({
      where: { id: basket.next!.id },
      data: { cutoffAt: at },
    });
  const qty = (lines: Line[]) =>
    Object.fromEntries(lines.map((l) => [l.productId, l.quantity]));

  beforeAll(async () => {
    t = await createTestApp();
    admin = await t.signInAdmin('+250788000001');
    customer = await t.signIn('+250788111222');
    other = await t.signIn('+250788333444');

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
    const product = async (slug: string, name: string, priceRwf: number) =>
      (
        await t
          .http()
          .post('/v1/admin/products')
          .set(as(admin))
          .send({
            slug,
            name,
            unit: '1 kg',
            priceRwf,
            categoryId: category.body.id,
            supplierId: supplier.body.id,
          })
          .expect(201)
      ).body.id as string;
    rice = await product('rice', 'Rice', 2000);
    oil = await product('oil', 'Cooking oil', 3000);
  });
  afterAll(async () => {
    await t?.app.close();
  });

  describe('admin settings', () => {
    it('admin sets delivery days per zone, kept in order', async () => {
      const zone = await t
        .http()
        .post('/v1/admin/delivery-zones')
        .set(as(admin))
        .send({
          name: 'Kigali: Gasabo',
          feeRwf: 1500,
          deliveryDays: [FRIDAY, 2],
        })
        .expect(201);
      expect(zone.body.deliveryDays).toEqual([2, FRIDAY]);
      zoneId = zone.body.id;

      await t
        .http()
        .post('/v1/admin/delivery-zones')
        .set(as(admin))
        .send({ name: 'Bad days', feeRwf: 0, deliveryDays: [0, 8] })
        .expect(400);

      const plain = await t
        .http()
        .post('/v1/admin/delivery-zones')
        .set(as(admin))
        .send({ name: 'Kigali: Kicukiro', feeRwf: 2000 })
        .expect(201);
      expect(plain.body.deliveryDays).toEqual([]);
      otherZoneId = plain.body.id;

      const pub = await t.http().get('/v1/delivery-zones').expect(200);
      expect(pub.body[0].deliveryDays).toEqual([2, FRIDAY]);
    });

    it('settings are public to read and admin-only to change', async () => {
      const pub = await t.http().get('/v1/settings').expect(200);
      expect(pub.body).toEqual({
        weeklyBasketsEnabled: true,
        recurringCutoffHours: 48,
        supportPhone: null,
        supportWhatsapp: null,
        supportEmail: null,
      });
      expect(pub.body).not.toHaveProperty('reminderHours');

      await t
        .http()
        .patch('/v1/admin/settings')
        .set(as(customer))
        .send({ recurringCutoffHours: 1 })
        .expect(403);
      await t
        .http()
        .patch('/v1/admin/settings')
        .set(as(admin))
        .send({ recurringCutoffHours: 0 })
        .expect(400);
      await t
        .http()
        .patch('/v1/admin/settings')
        .set(as(admin))
        .send({ supportPhone: '12345' })
        .expect(400);

      const saved = await t
        .http()
        .patch('/v1/admin/settings')
        .set(as(admin))
        .send({
          supportPhone: '0788 000 111',
          supportEmail: 'help@orelaxer.rw',
        })
        .expect(200);
      expect(saved.body.supportPhone).toBe('+250788000111');
      expect(saved.body.recurringCutoffHours).toBe(48);
      expect(saved.body.reminderHours).toBe(24);
    });
  });

  describe('customer plans a basket', () => {
    const plan = (body: Record<string, unknown>) =>
      t
        .http()
        .post('/v1/recurring-baskets')
        .set(as(customer))
        .send({
          name: 'Family weekly',
          frequency: 'weekly',
          deliveryDay: FRIDAY,
          zoneId,
          address: 'KG 11 Ave, house 24',
          items: [
            { productId: rice, quantity: 2 },
            { productId: oil, quantity: 1 },
          ],
          ...body,
        });

    it('only on a day the zone is served', async () => {
      const wrongDay = await plan({ deliveryDay: 3 }).expect(400);
      expect(wrongDay.body.message).toContain('Tuesday, Friday');
      const noDays = await plan({ zoneId: otherZoneId, deliveryDay: 3 }).expect(
        400,
      );
      expect(noDays.body.message).toContain("aren't scheduled yet");
    });

    it('rejects bad items', async () => {
      await plan({ items: [] }).expect(400);
      await plan({
        items: [
          { productId: rice, quantity: 1 },
          { productId: rice, quantity: 2 },
        ],
      }).expect(400);
      await plan({ items: [{ productId: rice, quantity: 100 }] }).expect(400);
      await plan({
        items: [
          { productId: '00000000-0000-4000-8000-000000000000', quantity: 1 },
        ],
      }).expect(400);
    });

    it('plans the first delivery on the next day whose deadline is ahead', async () => {
      const res = await plan({}).expect(200);
      basket = res.body as Basket;
      expect(basket.status).toBe('active');
      const expected = firstDeliveryDate(new Date(), FRIDAY, 48);
      expect(basket.next!.deliveryDate).toBe(toDateString(expected));
      expect(basket.next!.editable).toBe(true);
      expect(new Date(basket.next!.cutoffAt).getTime()).toBeGreaterThan(
        Date.now(),
      );
      expect(basket.next!.estimate).toEqual({
        subtotalRwf: 2 * 2000 + 3000,
        deliveryFeeRwf: 1500,
        totalRwf: 8500,
      });
      expect(basket.past).toEqual([]);
    });

    it('is private to its owner', async () => {
      await t
        .http()
        .get(`/v1/recurring-baskets/${basket.id}`)
        .set(as(other))
        .expect(404);
      await t
        .http()
        .post(`/v1/recurring-deliveries/${basket.next!.id}/skip`)
        .set(as(other))
        .expect(404);
      const mine = await t
        .http()
        .get('/v1/recurring-baskets')
        .set(as(other))
        .expect(200);
      expect(mine.body).toEqual([]);
    });
  });

  describe('changes before the deadline', () => {
    it('basket changes carry to the upcoming delivery', async () => {
      const res = await t
        .http()
        .patch(`/v1/recurring-baskets/${basket.id}`)
        .set(as(customer))
        .send({ items: [{ productId: rice, quantity: 1 }] })
        .expect(200);
      basket = res.body as Basket;
      expect(qty(basket.next!.items)).toEqual({ [rice]: 1 });
    });

    it('one delivery can differ from the basket', async () => {
      let res = await t
        .http()
        .put(`/v1/recurring-deliveries/${basket.next!.id}/items`)
        .set(as(customer))
        .send({ items: [{ productId: oil, quantity: 3 }] })
        .expect(200);
      basket = res.body as Basket;
      expect(basket.next!.customised).toBe(true);
      expect(qty(basket.next!.items)).toEqual({ [oil]: 3 });

      // A later basket change leaves that delivery alone.
      res = await t
        .http()
        .patch(`/v1/recurring-baskets/${basket.id}`)
        .set(as(customer))
        .send({ items: [{ productId: rice, quantity: 4 }] })
        .expect(200);
      basket = res.body as Basket;
      expect(qty(basket.items)).toEqual({ [rice]: 4 });
      expect(qty(basket.next!.items)).toEqual({ [oil]: 3 });
    });

    it('skipping plans the delivery a week later with the basket’s items', async () => {
      const skipped = basket.next!;
      const res = await t
        .http()
        .post(`/v1/recurring-deliveries/${skipped.id}/skip`)
        .set(as(customer))
        .expect(200);
      basket = res.body as Basket;
      expect(basket.past[0]).toMatchObject({
        id: skipped.id,
        status: 'skipped',
        reason: 'customer',
        editable: false,
      });
      expect(basket.next!.deliveryDate).toBe(
        toDateString(addDays(parseDate(skipped.deliveryDate)!, 7)),
      );
      expect(qty(basket.next!.items)).toEqual({ [rice]: 4 });
      expect(basket.next!.customised).toBe(false);
    });

    it('pausing skips deliveries before the end date', async () => {
      const first = parseDate(basket.next!.deliveryDate)!;
      const until = toDateString(addDays(first, 1));
      await t
        .http()
        .post(`/v1/recurring-baskets/${basket.id}/pause`)
        .set(as(customer))
        .send({ until: '2020-01-01' })
        .expect(400);
      const res = await t
        .http()
        .post(`/v1/recurring-baskets/${basket.id}/pause`)
        .set(as(customer))
        .send({ until })
        .expect(200);
      basket = res.body as Basket;
      expect(basket.status).toBe('paused');
      expect(basket.pausedUntil).toBe(until);
      expect(basket.past[0]).toMatchObject({
        status: 'skipped',
        reason: 'paused',
      });
      expect(basket.next!.deliveryDate).toBe(toDateString(addDays(first, 7)));
    });

    it('resuming never goes back to a date already handled', async () => {
      const res = await t
        .http()
        .post(`/v1/recurring-baskets/${basket.id}/resume`)
        .set(as(customer))
        .expect(200);
      const resumed = res.body as Basket;
      expect(resumed.status).toBe('active');
      expect(resumed.pausedUntil).toBeNull();
      // The two earlier Fridays were skipped, so the third stays.
      expect(resumed.next!.deliveryDate).toBe(basket.next!.deliveryDate);
      basket = resumed;
    });
  });

  describe('the deadline run', () => {
    it('sends one review reminder', async () => {
      await deadlineAt(new Date(Date.now() + 2 * 3_600_000));
      const before = t.texts().length;
      expect((await run()).reminded).toBe(1);
      expect((await run()).reminded).toBe(0);
      const sms = t.texts().slice(before);
      expect(sms).toHaveLength(1);
      expect(sms[0].to).toBe('+250788111222');
      expect(sms[0].message).toContain('Change or skip it before');
    });

    it('locks the delivery once the deadline passes', async () => {
      await deadlineAt(new Date(Date.now() - 1000));
      basket = await reload();
      expect(basket.next!.editable).toBe(false);
      await t
        .http()
        .put(`/v1/recurring-deliveries/${basket.next!.id}/items`)
        .set(as(customer))
        .send({ items: [{ productId: oil, quantity: 1 }] })
        .expect(409);
      await t
        .http()
        .post(`/v1/recurring-deliveries/${basket.next!.id}/skip`)
        .set(as(customer))
        .expect(409);
    });

    it('creates one unpaid order at today’s prices, even with two runs at once', async () => {
      // Oil joins the basket, then runs out: it's left out of the order.
      await t.prisma.recurringDeliveryItem.create({
        data: { deliveryId: basket.next!.id, productId: oil, quantity: 1 },
      });
      await t
        .http()
        .patch(`/v1/admin/products/${oil}`)
        .set(as(admin))
        .send({ inStock: false })
        .expect(200);
      await t
        .http()
        .patch(`/v1/admin/products/${rice}`)
        .set(as(admin))
        .send({ priceRwf: 2200 })
        .expect(200);

      const due = basket.next!;
      const before = t.texts().length;
      const [a, b] = await Promise.all([run(), run()]);
      expect(a.ordered + b.ordered).toBe(1);

      basket = await reload();
      const done = basket.past[0];
      expect(done).toMatchObject({
        id: due.id,
        status: 'ordered',
        leftOut: ['Cooking oil'],
      });
      expect(done.order).toMatchObject({
        status: 'placed',
        paymentStatus: 'unpaid',
        deliveryStatus: 'scheduled',
        totalRwf: 4 * 2200 + 1500,
      });
      expect(basket.next!.deliveryDate).toBe(
        toDateString(addDays(parseDate(due.deliveryDate)!, 7)),
      );

      const order = await t
        .http()
        .get(`/v1/orders/${done.order!.id}`)
        .set(as(customer))
        .expect(200);
      expect(order.body.deliveryDate).toBe(due.deliveryDate);
      expect(order.body.lines).toEqual([
        expect.objectContaining({
          productName: 'Rice',
          unitPriceRwf: 2200,
          quantity: 4,
        }),
      ]);

      const sms = t.texts().slice(before);
      expect(sms).toHaveLength(1);
      expect(sms[0].message).toContain(`${done.order!.number}`);
      expect(sms[0].message).toContain('RWF 10,300');

      // The customer pays it like any other order.
      const pay = await t
        .http()
        .post(`/v1/orders/${done.order!.id}/payments`)
        .set(as(customer))
        .send({ method: 'mtn_momo', phone: '0788111222' })
        .expect(200);
      await t
        .http()
        .post(`/v1/payments/${pay.body.id}/refresh`)
        .set(as(customer))
        .expect(200);
      basket = await reload();
      expect(basket.past[0].order!.paymentStatus).toBe('paid');
    });

    it('records a missed delivery when the zone stops serving that day', async () => {
      await t
        .http()
        .patch(`/v1/admin/delivery-zones/${zoneId}`)
        .set(as(admin))
        .send({ deliveryDays: [2] })
        .expect(200);
      await deadlineAt(new Date(Date.now() - 1000));
      const r = await run();
      expect(r.missed).toBe(1);
      basket = await reload();
      expect(basket.past[0]).toMatchObject({
        status: 'missed',
        reason: 'zone_unavailable',
        order: null,
      });
      expect(t.texts().at(-1)!.message).toContain("couldn't prepare");
    });
  });

  describe('ending and admin view', () => {
    it('cancelling stops the upcoming delivery and further changes', async () => {
      const res = await t
        .http()
        .post(`/v1/recurring-baskets/${basket.id}/cancel`)
        .set(as(customer))
        .send({ reason: 'Moving house' })
        .expect(200);
      basket = res.body as Basket;
      expect(basket.status).toBe('cancelled');
      expect(basket.next).toBeNull();
      expect(basket.past[0]).toMatchObject({
        status: 'skipped',
        reason: 'cancelled',
      });
      await t
        .http()
        .patch(`/v1/recurring-baskets/${basket.id}`)
        .set(as(customer))
        .send({ name: 'Again' })
        .expect(409);
      expect(await run()).toMatchObject({ ordered: 0, missed: 0 });
    });

    it('admin lists baskets with their customer', async () => {
      await t
        .http()
        .get('/v1/admin/recurring-baskets')
        .set(as(customer))
        .expect(403);
      const res = await t
        .http()
        .get('/v1/admin/recurring-baskets?status=cancelled')
        .set(as(admin))
        .expect(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].customer.phone).toBe('+250788111222');
    });

    it('admin can switch new baskets off', async () => {
      await t
        .http()
        .patch('/v1/admin/settings')
        .set(as(admin))
        .send({ weeklyBasketsEnabled: false })
        .expect(200);
      await t
        .http()
        .patch(`/v1/admin/delivery-zones/${zoneId}`)
        .set(as(admin))
        .send({ deliveryDays: [2, FRIDAY] })
        .expect(200);
      await t
        .http()
        .post('/v1/recurring-baskets')
        .set(as(customer))
        .send({
          name: 'Another',
          frequency: 'fortnightly',
          deliveryDay: FRIDAY,
          zoneId,
          address: 'KG 11 Ave, house 24',
          items: [{ productId: rice, quantity: 1 }],
        })
        .expect(409);
    });
  });
});
