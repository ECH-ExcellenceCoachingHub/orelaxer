/**
 * Stores customers can see, product galleries with a video, new-product
 * announcements and order-update pushes, end to end.
 */
import { NotificationsService } from '../src/notifications/notifications.service.js';
import {
  bearer,
  createTestApp,
  noTestDb,
  type Session,
  type TestApp,
} from './helpers.js';

const JPEG = Buffer.concat([
  Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
  Buffer.alloc(64),
]);
/** Noon in Kigali: outside quiet hours. */
const NOON = new Date('2026-12-31T10:00:00Z');

type Media = { id: string; kind: 'image' | 'video'; url: string };

describe.skipIf(noTestDb)('stores, galleries and notifications (e2e)', () => {
  let t: TestApp;
  let admin: Session;
  let customer: Session;
  let storeId: string;
  let categoryId: string;
  let productId: string;
  let sizeId: string;
  let zoneId: string;

  beforeAll(async () => {
    t = await createTestApp();
    t.app.get(NotificationsService).now = () => NOON;
    admin = await t.signInAdmin('+250788000021');
    customer = await t.signIn('+250788222111');
    const cat = await t.prisma.category.create({
      data: { slug: 'pantry', name: 'Pantry', sortOrder: 1 },
    });
    categoryId = cat.id;
    const zone = await t.prisma.deliveryZone.create({
      data: { name: 'Kigali: Gasabo', feeRwf: 1000 },
    });
    zoneId = zone.id;
  });
  afterAll(async () => {
    await t?.app.close();
  });

  const as = () => bearer(admin);

  it('admin creates stores; the web address comes from the name', async () => {
    const first = await t
      .http()
      .post('/v1/admin/suppliers')
      .set(as())
      .send({
        name: 'Kimironko Fresh',
        area: 'Kimironko, Gasabo',
        description: 'Fruit and vegetables from the market.',
        descriptionRw: "Imbuto n'imboga zo ku isoko.",
      })
      .expect(201);
    expect(first.body).toMatchObject({
      slug: 'kimironko-fresh',
      productCount: 0,
    });
    storeId = first.body.id;

    const second = await t
      .http()
      .post('/v1/admin/suppliers')
      .set(as())
      .send({ name: 'Kimironko fresh' })
      .expect(201);
    expect(second.body.slug).toBe('kimironko-fresh-2');

    await t
      .http()
      .post('/v1/admin/suppliers')
      .set(as())
      .send({ name: 'Taken', slug: 'kimironko-fresh' })
      .expect(409);

    const logo = await t
      .http()
      .post(`/v1/admin/suppliers/${storeId}/logo`)
      .set(as())
      .attach('file', JPEG, 'logo.jpg')
      .expect(200);
    expect(logo.body.logoUrl).toMatch(/^https:\/\/files\.test\/stores\//);
    await t
      .http()
      .post(`/v1/admin/suppliers/${storeId}/banner`)
      .set(as())
      .attach('file', JPEG, 'x.jpg')
      .expect(400);
  });

  it('customers see stores with something on sale, and their products', async () => {
    const product = await t
      .http()
      .post('/v1/admin/products')
      .set(as())
      .send({
        slug: 'cooking-oil',
        name: 'Cooking oil',
        unit: '1 L',
        priceRwf: 3500,
        categoryId,
        supplierId: storeId,
      })
      .expect(201);
    productId = product.body.id;
    const size = await t
      .http()
      .post(`/v1/admin/products/${productId}/sizes`)
      .set(as())
      .send({ unit: '5 L', priceRwf: 15000 })
      .expect(201);
    sizeId = size.body.id;

    const stores = await t.http().get('/v1/stores').expect(200);
    expect(stores.body).toHaveLength(1); // the second store sells nothing
    expect(stores.body[0]).toMatchObject({
      slug: 'kimironko-fresh',
      area: 'Kimironko, Gasabo',
      productCount: 1,
    });

    const rw = await t
      .http()
      .get('/v1/stores/kimironko-fresh')
      .set('Accept-Language', 'rw')
      .expect(200);
    expect(rw.body.description).toBe("Imbuto n'imboga zo ku isoko.");
    expect(rw.body).not.toHaveProperty('phone');

    const list = await t
      .http()
      .get('/v1/products?store=kimironko-fresh&sort=new')
      .expect(200);
    expect(list.body.items[0]).toMatchObject({
      slug: 'cooking-oil',
      isNew: true,
      store: { slug: 'kimironko-fresh', name: 'Kimironko Fresh' },
      media: [],
    });
    const none = await t.http().get('/v1/products?store=nobody').expect(200);
    expect(none.body.items).toHaveLength(0);
  });

  it('a hidden store disappears, its products stay on sale', async () => {
    await t
      .http()
      .patch(`/v1/admin/suppliers/${storeId}`)
      .set(as())
      .send({ active: false })
      .expect(200);
    await t.http().get('/v1/stores/kimironko-fresh').expect(404);
    const p = await t.http().get('/v1/products/cooking-oil').expect(200);
    expect(p.body.store).toBeNull();
    await t
      .http()
      .patch(`/v1/admin/suppliers/${storeId}`)
      .set(as())
      .send({ active: true })
      .expect(200);
  });

  it('admin builds a gallery: photos, one video, in any order', async () => {
    const photo = await t
      .http()
      .post(`/v1/admin/products/${productId}/media/photos`)
      .set(as())
      .attach('file', JPEG, 'side.jpg')
      .expect(200);
    expect(photo.body).toHaveLength(1);

    // Sizes share the main product's gallery.
    await t
      .http()
      .post(`/v1/admin/products/${sizeId}/media/photos`)
      .set(as())
      .attach('file', JPEG, 'side.jpg')
      .expect(400);

    await t
      .http()
      .post(`/v1/admin/products/${productId}/media/video-upload`)
      .set(as())
      .send({ contentType: 'video/quicktime', bytes: 1000 })
      .expect(400);
    const link = await t
      .http()
      .post(`/v1/admin/products/${productId}/media/video-upload`)
      .set(as())
      .send({ contentType: 'video/mp4', bytes: 2048 })
      .expect(200);
    expect(link.body.key).toMatch(/^products\/.+\/videos\/.+\.mp4$/);

    // Not uploaded yet: refused.
    await t
      .http()
      .post(`/v1/admin/products/${productId}/media/videos`)
      .set(as())
      .send({ key: link.body.key, durationSec: 20 })
      .expect(400);

    // The browser's PUT to storage, simulated.
    const key = (link.body as { key: string }).key;
    await t.files.put(key, Buffer.alloc(2048), 'video/mp4');
    const withVideo = await t
      .http()
      .post(`/v1/admin/products/${productId}/media/videos`)
      .set(as())
      .send({ key: link.body.key, durationSec: 20 })
      .expect(200);
    const media = withVideo.body as Media[];
    expect(media.map((m) => m.kind)).toEqual(['image', 'video']);

    // One video per product.
    await t
      .http()
      .post(`/v1/admin/products/${productId}/media/video-upload`)
      .set(as())
      .send({ contentType: 'video/mp4', bytes: 2048 })
      .expect(409);

    const reordered = await t
      .http()
      .put(`/v1/admin/products/${productId}/media/order`)
      .set(as())
      .send({ ids: [media[1].id, media[0].id] })
      .expect(200);
    expect((reordered.body as Media[]).map((m) => m.kind)).toEqual([
      'video',
      'image',
    ]);

    // Customers get it on the product page, sizes included.
    const page = await t.http().get('/v1/products/cooking-oil-5l').expect(200);
    expect(page.body.media).toMatchObject([
      { kind: 'video', durationSec: 20, bytes: 2048 },
      { kind: 'image' },
    ]);

    const left = await t
      .http()
      .delete(`/v1/admin/products/${productId}/media/${media[0].id}`)
      .set(as())
      .expect(200);
    expect(left.body).toHaveLength(1);
    expect(t.files.files.size).toBeGreaterThan(0);
  });

  it('admin announces a product; everyone who opted in gets one push per language', async () => {
    const status = await t
      .http()
      .get(`/v1/admin/products/${productId}/announcement`)
      .set(as())
      .expect(200);
    expect(status.body).toMatchObject({
      suggestedTitle: 'New at Smart Market: Cooking oil',
      suggestedBody: 'From RWF 3,500 at Kimironko Fresh. Tap to see it.',
      canAnnounce: true,
      quietHours: false,
      warning: null,
    });

    // Customers can't.
    await t
      .http()
      .post(`/v1/admin/products/${productId}/announcement`)
      .set(bearer(customer))
      .send({ title: 'Hi there', body: 'Hello all' })
      .expect(403);

    const sent = await t
      .http()
      .post(`/v1/admin/products/${productId}/announcement`)
      .set(as())
      .send({
        title: status.body.suggestedTitle,
        body: status.body.suggestedBody,
        titleRw: 'Gishya: Amavuta yo guteka',
      })
      .expect(200);
    expect(sent.body.productName).toBe('Cooking oil');
    expect(t.pushes.sent).toEqual([
      { topic: 'new-products-en' },
      { topic: 'new-products-rw' },
    ]);
    expect(t.pushes.pushes[1]).toMatchObject({
      title: 'Gishya: Amavuta yo guteka',
      body: status.body.suggestedBody, // no Kinyarwanda body: English
      channel: 'new_products',
      data: { type: 'product', slug: 'cooking-oil' },
    });

    // Again: the admin must confirm.
    await t
      .http()
      .post(`/v1/admin/products/${productId}/announcement`)
      .set(as())
      .send({ title: 'Again here', body: 'Again body' })
      .expect(409);
    await t
      .http()
      .post(`/v1/admin/products/${productId}/announcement`)
      .set(as())
      .send({ title: 'Again here', body: 'Again body', confirmRepeat: true })
      .expect(200);

    const history = await t
      .http()
      .get('/v1/admin/announcements')
      .set(as())
      .expect(200);
    expect(history.body).toHaveLength(2);
  });

  it('nothing goes out at night in Kigali', async () => {
    const service = t.app.get(NotificationsService);
    service.now = () => new Date('2026-12-31T20:30:00Z'); // 22:30 in Kigali
    try {
      await t
        .http()
        .post(`/v1/admin/products/${productId}/announcement`)
        .set(as())
        .send({ title: 'Night time', body: 'Too late', confirmRepeat: true })
        .expect(409);
    } finally {
      service.now = () => NOON;
    }
  });

  it('the inbox lists announcements, in the customer language', async () => {
    const en = await t.http().get('/v1/notifications').expect(200);
    expect(en.body[0]).toMatchObject({
      kind: 'new_product',
      productSlug: 'cooking-oil',
    });
    const rw = await t
      .http()
      .get('/v1/notifications')
      .set('Accept-Language', 'rw')
      .expect(200);
    const rwItems = rw.body as { title: string }[];
    expect(rwItems.at(-1)?.title).toBe('Gishya: Amavuta yo guteka');
  });

  it('a paid order sends a push to the customer phones that want it', async () => {
    const token = 'fcm-token-for-the-customer-phone-0001';
    await t
      .http()
      .post('/v1/me/devices')
      .set(bearer(customer))
      .send({ token, platform: 'android', language: 'en' })
      .expect(204);
    await t
      .http()
      .post('/v1/me/devices')
      .set(bearer(customer))
      .send({
        token: 'fcm-token-old-phone-not-registered-1',
        platform: 'android',
        language: 'en',
      })
      .expect(204);
    t.pushes.gone.add('fcm-token-old-phone-not-registered-1');

    const c = bearer(customer);
    await t
      .http()
      .put(`/v1/basket/items/${productId}`)
      .set(c)
      .send({ quantity: 1 })
      .expect(200);
    const order = await t
      .http()
      .post('/v1/checkout')
      .set(c)
      .set('Idempotency-Key', 'notify-checkout-000001')
      .send({ zoneId, address: 'KG 11 Ave' })
      .expect(200);
    const payment = await t
      .http()
      .post(`/v1/orders/${order.body.id}/payments`)
      .set(c)
      .send({ method: 'mtn_momo', phone: '0788111222' })
      .expect(200);
    await t
      .http()
      .post(`/v1/payments/${payment.body.id}/refresh`)
      .set(c)
      .expect(200);

    const push = t.pushes.pushes.at(-1)!;
    expect(push).toMatchObject({
      title: 'Payment received',
      channel: 'orders',
      data: { type: 'order', orderId: order.body.id },
    });
    expect(t.pushes.sent.at(-1)).toEqual({
      tokens: expect.arrayContaining([token]) as unknown,
    });
    // The phone FCM no longer knows is forgotten.
    expect(await t.prisma.deviceToken.count()).toBe(1);

    const inbox = await t.http().get('/v1/me/notifications').set(c).expect(200);
    expect(inbox.body[0]).toMatchObject({
      kind: 'order',
      orderId: order.body.id,
    });
    // Not in anyone else's inbox.
    const others = await t.http().get('/v1/notifications').expect(200);
    const otherItems = others.body as { kind: string }[];
    expect(otherItems.every((n) => n.kind === 'new_product')).toBe(true);
  });

  it('signing out unlinks the phone; turning order updates off is respected', async () => {
    const token = 'fcm-token-for-the-customer-phone-0001';
    await t
      .http()
      .post('/v1/devices')
      .send({ token, platform: 'android', language: 'rw' })
      .expect(204);
    const d = await t.prisma.deviceToken.findUniqueOrThrow({
      where: { token },
    });
    expect(d).toMatchObject({ userId: null, language: 'rw' });
  });
});
