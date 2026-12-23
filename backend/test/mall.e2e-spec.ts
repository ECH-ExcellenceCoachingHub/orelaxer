/**
 * The Mall end to end against a real database, with the fake payment
 * provider: admin sets up the catalogue and delivery fees, a customer fills a
 * basket, checks out and pays by mobile money.
 */
import {
  bearer,
  createTestApp,
  noTestDb,
  type Session,
  type TestApp,
} from './helpers.js';

type Product = { id: string; slug: string; priceRwf: number };
type Order = {
  id: string;
  number: string;
  status: string;
  paymentStatus: string;
  deliveryStatus: string;
  subtotalRwf: number;
  deliveryFeeRwf: number;
  totalRwf: number;
  lines: { productName: string; unitPriceRwf: number; quantity: number }[];
};
type Payment = {
  id: string;
  status: string;
  amountRwf: number;
  payerPhone: string;
};

describe.skipIf(noTestDb)('mall (e2e)', () => {
  let t: TestApp;
  let admin: Session;
  let customer: Session;
  let other: Session;
  let zoneId: string;
  let avocado: Product;
  let milk: Product;

  beforeAll(async () => {
    t = await createTestApp();
    admin = await t.signInAdmin('+250788000001');
    customer = await t.signIn('+250788111222');
    other = await t.signIn('+250788333444');
  });
  afterAll(async () => {
    await t?.app.close();
  });

  it('only admins can manage the catalogue', async () => {
    await t.http().get('/v1/admin/products').set(bearer(customer)).expect(403);
  });

  it('admin sets up suppliers, categories, products and delivery zones', async () => {
    const as = bearer(admin);
    const supplier = await t
      .http()
      .post('/v1/admin/suppliers')
      .set(as)
      .send({ name: 'Nyabugogo Fresh', phone: '0788 999 000' })
      .expect(201);
    expect(supplier.body.phone).toBe('+250788999000');

    const fruit = await t
      .http()
      .post('/v1/admin/categories')
      .set(as)
      .send({ slug: 'fruit-veg', name: 'Fruit & vegetables' })
      .expect(201);
    await t
      .http()
      .post('/v1/admin/categories')
      .set(as)
      .send({ slug: 'fruit-veg', name: 'Duplicate' })
      .expect(409);

    const product = (slug: string, name: string, priceRwf: number) =>
      t
        .http()
        .post('/v1/admin/products')
        .set(as)
        .send({
          slug,
          name,
          unit: '1 kg',
          priceRwf,
          categoryId: fruit.body.id,
          supplierId: supplier.body.id,
        })
        .expect(201)
        .then((r) => r.body as Product);
    avocado = await product('avocado', 'Avocados', 2500);
    milk = await product('fresh-milk', 'Fresh milk', 1200);

    // One product, for the edit screen.
    const one = await t
      .http()
      .get(`/v1/admin/products/${avocado.id}`)
      .set(as)
      .expect(200);
    expect(one.body).toMatchObject({ name: 'Avocados', priceRwf: 2500 });
    await t
      .http()
      .get('/v1/admin/products/00000000-0000-4000-8000-000000000000')
      .set(as)
      .expect(404);

    // Money is whole RWF.
    await t
      .http()
      .post('/v1/admin/products')
      .set(as)
      .send({
        slug: 'bad',
        name: 'Bad price',
        unit: '1 kg',
        priceRwf: 99.5,
        categoryId: fruit.body.id,
        supplierId: supplier.body.id,
      })
      .expect(400);

    const zone = await t
      .http()
      .post('/v1/admin/delivery-zones')
      .set(as)
      .send({ name: 'Kigali: Gasabo', feeRwf: 1500 })
      .expect(201);
    zoneId = zone.body.id;
  });

  it('customers browse the catalogue without signing in', async () => {
    const cats = await t.http().get('/v1/categories').expect(200);
    expect(cats.body).toHaveLength(1);

    const list = await t
      .http()
      .get('/v1/products?category=fruit-veg&q=avo')
      .expect(200);
    expect(list.body).toMatchObject({
      total: 1,
      items: [{ slug: 'avocado', priceRwf: 2500 }],
    });

    await t.http().get('/v1/products/avocado').expect(200);
    const zones = await t.http().get('/v1/delivery-zones').expect(200);
    expect(zones.body).toEqual([
      { id: zoneId, name: 'Kigali: Gasabo', feeRwf: 1500, deliveryDays: [] },
    ]);
  });

  it('builds a basket with server-side prices', async () => {
    const as = bearer(customer);
    await t
      .http()
      .put(`/v1/basket/items/${avocado.id}`)
      .set(as)
      .send({ quantity: 2 })
      .expect(200);
    const basket = await t
      .http()
      .put(`/v1/basket/items/${milk.id}`)
      .set(as)
      .send({ quantity: 3 })
      .expect(200);
    expect(basket.body).toMatchObject({
      subtotalRwf: 2 * 2500 + 3 * 1200,
      itemCount: 5,
      readyForCheckout: true,
    });

    await t
      .http()
      .put(`/v1/basket/items/${milk.id}`)
      .set(as)
      .send({ quantity: 100 })
      .expect(400);

    // Another customer's basket is separate.
    const theirs = await t
      .http()
      .get('/v1/basket')
      .set(bearer(other))
      .expect(200);
    expect(theirs.body.lines).toHaveLength(0);
  });

  it('refuses checkout while something is out of stock', async () => {
    await t
      .http()
      .patch(`/v1/admin/products/${milk.id}`)
      .set(bearer(admin))
      .send({ inStock: false })
      .expect(200);

    const basket = await t
      .http()
      .get('/v1/basket')
      .set(bearer(customer))
      .expect(200);
    expect(basket.body.readyForCheckout).toBe(false);
    await t
      .http()
      .post('/v1/checkout')
      .set(bearer(customer))
      .send({ zoneId, address: 'KG 11 Ave, house 24' })
      .expect(409);

    await t
      .http()
      .patch(`/v1/admin/products/${milk.id}`)
      .set(bearer(admin))
      .send({ inStock: true })
      .expect(200);
  });

  let order: Order;

  it('checks out once, even when the request is retried', async () => {
    const send = () =>
      t
        .http()
        .post('/v1/checkout')
        .set(bearer(customer))
        .set('Idempotency-Key', 'checkout-attempt-0001')
        .send({ zoneId, address: 'KG 11 Ave, house 24', note: 'Blue gate' })
        .expect(200)
        .then((r) => r.body as Order);

    order = await send();
    expect(order).toMatchObject({
      status: 'placed',
      paymentStatus: 'unpaid',
      deliveryStatus: 'not_scheduled',
      subtotalRwf: 8600,
      deliveryFeeRwf: 1500,
      totalRwf: 10_100,
    });
    expect(order.number).toMatch(/^ORX-\d{6}$/);

    const retry = await send();
    expect(retry.id).toBe(order.id);
    expect(await t.prisma.order.count()).toBe(1);

    const basket = await t
      .http()
      .get('/v1/basket')
      .set(bearer(customer))
      .expect(200);
    expect(basket.body.lines).toHaveLength(0);
  });

  it('keeps the price paid even if the product price changes later', async () => {
    await t
      .http()
      .patch(`/v1/admin/products/${avocado.id}`)
      .set(bearer(admin))
      .send({ priceRwf: 3000 })
      .expect(200);
    const again = await t
      .http()
      .get(`/v1/orders/${order.id}`)
      .set(bearer(customer))
      .expect(200);
    const line = (again.body as Order).lines.find(
      (l) => l.productName === 'Avocados',
    );
    expect(line?.unitPriceRwf).toBe(2500);
  });

  it("hides one customer's orders from another", async () => {
    await t.http().get(`/v1/orders/${order.id}`).set(bearer(other)).expect(404);
  });

  it('a declined payment can be retried, and only verified payments count', async () => {
    const as = bearer(customer);

    // The number must match the network.
    await t
      .http()
      .post(`/v1/orders/${order.id}/payments`)
      .set(as)
      .send({ method: 'airtel_money', phone: '0788111222' })
      .expect(400);

    // Fake provider: numbers ending in 0 decline.
    const declined = await t
      .http()
      .post(`/v1/orders/${order.id}/payments`)
      .set(as)
      .send({ method: 'mtn_momo', phone: '0788111220' })
      .expect(200)
      .then((r) => r.body as Payment);
    expect(declined).toMatchObject({ status: 'pending', amountRwf: 10_100 });

    const refreshed = await t
      .http()
      .post(`/v1/payments/${declined.id}/refresh`)
      .set(as)
      .expect(200)
      .then((r) => r.body as Payment);
    expect(refreshed.status).toBe('failed');

    let current = await t
      .http()
      .get(`/v1/orders/${order.id}`)
      .set(as)
      .expect(200);
    expect(current.body.paymentStatus).toBe('failed');

    const payment = await t
      .http()
      .post(`/v1/orders/${order.id}/payments`)
      .set(as)
      .send({ method: 'mtn_momo', phone: '0788111222' })
      .expect(200)
      .then((r) => r.body as Payment);
    expect(payment.payerPhone).toBe('+250788***222');

    current = await t.http().get(`/v1/orders/${order.id}`).set(as).expect(200);
    expect(current.body.paymentStatus).toBe('pending');
  });

  it('a callback triggers verification, and repeated callbacks change nothing', async () => {
    const target = await t.prisma.payment.findFirstOrThrow({
      where: { orderId: order.id, status: 'pending' },
    });

    // A forged callback claiming success for an unknown reference is ignored.
    await t
      .http()
      .post('/v1/payments/itecpay/callback')
      .send({ req_ref: 'not-ours', status: 'successful', amount: 10_100 })
      .expect(200, { received: true });

    for (let i = 0; i < 3; i++) {
      await t
        .http()
        .post('/v1/payments/itecpay/callback')
        .send({ req_ref: target.reference, status: 'successful' })
        .expect(200);
    }

    const final = await t
      .http()
      .get(`/v1/orders/${order.id}`)
      .set(bearer(customer))
      .expect(200);
    const body = final.body as Order & { payments: Payment[] };
    expect(body.paymentStatus).toBe('paid');
    // Order and delivery status are untouched by payment.
    expect(body.status).toBe('placed');
    expect(body.deliveryStatus).toBe('not_scheduled');
    expect(body.payments.filter((p) => p.status === 'paid')).toHaveLength(1);
  });

  it('a paid order cannot be paid again or cancelled by the customer', async () => {
    const as = bearer(customer);
    await t
      .http()
      .post(`/v1/orders/${order.id}/payments`)
      .set(as)
      .send({ method: 'mtn_momo', phone: '0788111222' })
      .expect(409);
    await t.http().post(`/v1/orders/${order.id}/cancel`).set(as).expect(409);
  });

  it('an unpaid order can be cancelled', async () => {
    const as = bearer(customer);
    await t
      .http()
      .put(`/v1/basket/items/${milk.id}`)
      .set(as)
      .send({ quantity: 1 })
      .expect(200);
    const second = await t
      .http()
      .post('/v1/checkout')
      .set(as)
      .send({ zoneId, address: 'KG 11 Ave, house 24' })
      .expect(200)
      .then((r) => r.body as Order);

    const cancelled = await t
      .http()
      .post(`/v1/orders/${second.id}/cancel`)
      .set(as)
      .expect(200);
    expect(cancelled.body).toMatchObject({
      status: 'cancelled',
      paymentStatus: 'unpaid',
      deliveryStatus: 'cancelled',
    });
    await t
      .http()
      .post(`/v1/orders/${second.id}/payments`)
      .set(as)
      .send({ method: 'mtn_momo', phone: '0788111222' })
      .expect(409);
  });

  it('admin sees all orders, filtered by payment status', async () => {
    const paid = await t
      .http()
      .get('/v1/admin/orders?paymentStatus=paid')
      .set(bearer(admin))
      .expect(200);
    expect((paid.body as Order[]).map((o) => o.id)).toEqual([order.id]);
  });
});
