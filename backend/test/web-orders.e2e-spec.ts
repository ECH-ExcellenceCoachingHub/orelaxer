/**
 * Website orders: a shopper with no account sends a basket by WhatsApp or
 * email, the order is saved with catalogue prices, and admins work on it.
 */
import {
  bearer,
  createTestApp,
  noTestDb,
  type Session,
  type TestApp,
} from './helpers.js';

type Receipt = {
  id: string;
  number: string;
  subtotalRwf: number;
  deliveryFeeRwf: number;
  totalRwf: number;
  zoneName: string | null;
  lines: {
    productName: string;
    slug: string;
    unitPriceRwf: number;
    quantity: number;
  }[];
};

describe.skipIf(noTestDb)('web orders (e2e)', () => {
  let t: TestApp;
  let admin: Session;
  let customer: Session;
  let zoneId: string;
  let rice: { id: string };
  let beans: { id: string };

  beforeAll(async () => {
    t = await createTestApp();
    admin = await t.signInAdmin('+250788000001');
    customer = await t.signIn('+250788111222');
    const as = bearer(admin);
    const supplier = await t
      .http()
      .post('/v1/admin/suppliers')
      .set(as)
      .send({ name: 'Kimironko market' })
      .expect(201);
    const pantry = await t
      .http()
      .post('/v1/admin/categories')
      .set(as)
      .send({ slug: 'pantry', name: 'Pantry' })
      .expect(201);
    const product = (slug: string, name: string, priceRwf: number) =>
      t
        .http()
        .post('/v1/admin/products')
        .set(as)
        .send({
          slug,
          name,
          unit: '5 kg',
          priceRwf,
          categoryId: pantry.body.id,
          supplierId: supplier.body.id,
        })
        .expect(201)
        .then((r) => r.body as { id: string });
    rice = await product('rice-5-kg', 'Rice', 7500);
    beans = await product('red-beans-5-kg', 'Red beans', 6000);
    const zone = await t
      .http()
      .post('/v1/admin/delivery-zones')
      .set(as)
      .send({ name: 'Kigali: Kicukiro', feeRwf: 1500 })
      .expect(201);
    zoneId = zone.body.id;
  });
  afterAll(async () => {
    await t?.app.close();
  });

  const order = (over: Record<string, unknown> = {}) => ({
    clientRequestId: 'req-0000000001',
    channel: 'email',
    items: [
      { productId: rice.id, quantity: 2 },
      { productId: beans.id, quantity: 1 },
    ],
    customerName: 'Aline Uwase',
    phone: '0788 123 456',
    zoneId,
    address: 'KG 11 Ave, near the market',
    ...over,
  });

  it('saves an order without signing in, priced from the catalogue', async () => {
    const res = await t.http().post('/v1/web-orders').send(order()).expect(200);
    const r = res.body as Receipt;
    expect(r.number).toMatch(/^WEB-\d{6}$/);
    expect(r).toMatchObject({
      subtotalRwf: 21000,
      deliveryFeeRwf: 1500,
      totalRwf: 22500,
      zoneName: 'Kigali: Kicukiro',
    });
    expect(
      r.lines.map((l) => [l.productName, l.slug, l.unitPriceRwf, l.quantity]),
    ).toEqual([
      ['Red beans', 'red-beans-5-kg', 6000, 1],
      ['Rice', 'rice-5-kg', 7500, 2],
    ]);

    // Pressing send again gives the same order, not a second one.
    const again = await t
      .http()
      .post('/v1/web-orders')
      .send(order())
      .expect(200);
    expect(again.body.id).toBe(r.id);
    expect(await t.prisma.webOrder.count()).toBe(1);
  });

  it('checks the phone, the zone and that items are still on sale', async () => {
    await t
      .http()
      .post('/v1/web-orders')
      .send(order({ clientRequestId: 'req-0000000002', phone: '12345' }))
      .expect(400);
    await t
      .http()
      .post('/v1/web-orders')
      .send(order({ clientRequestId: 'req-0000000003', zoneId: undefined }))
      .expect(400);
    await t
      .http()
      .post('/v1/web-orders')
      .send(order({ clientRequestId: 'req-0000000004', items: [] }))
      .expect(400);
    await t
      .http()
      .post('/v1/web-orders')
      .send(
        order({
          clientRequestId: 'req-0000000005',
          items: [{ productId: rice.id, quantity: 500 }],
        }),
      )
      .expect(400);

    await t
      .http()
      .patch(`/v1/admin/products/${beans.id}`)
      .set(bearer(admin))
      .send({ inStock: false })
      .expect(200);
    const sold = await t
      .http()
      .post('/v1/web-orders')
      .send(order({ clientRequestId: 'req-0000000006' }))
      .expect(409);
    expect(sold.body.unavailable).toEqual(['Red beans']);
  });

  it('admins list, open and update website orders; others cannot', async () => {
    await t.http().get('/v1/admin/web-orders').expect(401);
    await t
      .http()
      .get('/v1/admin/web-orders')
      .set(bearer(customer))
      .expect(403);

    const as = bearer(admin);
    const list = await t.http().get('/v1/admin/web-orders').set(as).expect(200);
    expect(list.body).toMatchObject({ total: 1, page: 1 });
    const [first] = list.body.items;
    expect(first).toMatchObject({
      status: 'placed',
      channel: 'email',
      customerName: 'Aline Uwase',
      phone: '+250788123456',
    });

    const updated = await t
      .http()
      .patch(`/v1/admin/web-orders/${first.id}`)
      .set(as)
      .send({ status: 'confirmed', staffNote: 'Called, pays MoMo on delivery' })
      .expect(200);
    expect(updated.body).toMatchObject({
      status: 'confirmed',
      staffNote: 'Called, pays MoMo on delivery',
    });

    const placed = await t
      .http()
      .get('/v1/admin/web-orders?status=placed')
      .set(as)
      .expect(200);
    expect(placed.body.total).toBe(0);
    await t
      .http()
      .patch(`/v1/admin/web-orders/${first.id}`)
      .set(as)
      .send({ status: 'nope' })
      .expect(400);
    await t
      .http()
      .get('/v1/admin/web-orders/00000000-0000-4000-8000-000000000000')
      .set(as)
      .expect(404);
  });
});
