/**
 * Product photos end to end: admin uploads, replaces and removes a photo;
 * the shop shows it; only real images are accepted.
 */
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
const PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.alloc(64),
]);

type Product = { id: string; imageUrl: string | null };

describe.skipIf(noTestDb)('product images (e2e)', () => {
  let t: TestApp;
  let admin: Session;
  let customer: Session;
  let productId: string;

  beforeAll(async () => {
    t = await createTestApp();
    admin = await t.signInAdmin('+250788000011');
    customer = await t.signIn('+250788111999');
    const supplier = await t.prisma.supplier.create({
      data: { name: 'S', slug: 's' },
    });
    const category = await t.prisma.category.create({
      data: { slug: 'fruit', name: 'Fruit', sortOrder: 1 },
    });
    const product = await t.prisma.product.create({
      data: {
        slug: 'mango',
        name: 'Mangoes',
        unit: '1 kg',
        priceRwf: 2000,
        categoryId: category.id,
        supplierId: supplier.id,
      },
    });
    productId = product.id;
  });
  afterAll(async () => {
    await t?.app.close();
  });

  const upload = (who: Session, body: Buffer, name = 'photo.jpg') =>
    t
      .http()
      .post(`/v1/admin/products/${productId}/image`)
      .set(bearer(who))
      .attach('file', body, name);

  it('only admins can upload', async () => {
    await upload(customer, JPEG).expect(403);
  });

  it('refuses files that are not JPEG, PNG or WebP', async () => {
    const res = await upload(admin, Buffer.from('<svg/>'), 'photo.jpg').expect(
      400,
    );
    expect((res.body as { message: string }).message).toMatch(
      /JPEG, PNG or WebP/,
    );
    await t
      .http()
      .post(`/v1/admin/products/${productId}/image`)
      .set(bearer(admin))
      .expect(400);
    expect(t.files.files.size).toBe(0);
  });

  it('refuses photos over 5 MB', async () => {
    const big = Buffer.concat([JPEG, Buffer.alloc(5 * 1024 * 1024)]);
    await upload(admin, big).expect(413);
  });

  it('uploads, replaces and removes a photo; the shop shows it', async () => {
    const first = (await upload(admin, JPEG).expect(200)).body as Product;
    expect(first.imageUrl).toMatch(
      new RegExp(
        `^https://files\\.test/products/${productId}/[0-9a-f-]+\\.jpg$`,
      ),
    );
    expect(t.files.files.size).toBe(1);

    const shop = await t.http().get('/v1/products/mango').expect(200);
    expect((shop.body as Product).imageUrl).toBe(first.imageUrl);

    const second = (await upload(admin, PNG, 'x.png').expect(200))
      .body as Product;
    expect(second.imageUrl).toMatch(/\.png$/);
    expect(t.files.files.size).toBe(1); // the replaced photo is deleted
    expect([...t.files.files.values()][0].contentType).toBe('image/png');

    const removed = (
      await t
        .http()
        .delete(`/v1/admin/products/${productId}/image`)
        .set(bearer(admin))
        .expect(200)
    ).body as Product;
    expect(removed.imageUrl).toBeNull();
    expect(t.files.files.size).toBe(0);
  });

  it('answers 404 for an unknown product', async () => {
    await t
      .http()
      .post('/v1/admin/products/00000000-0000-4000-8000-000000000000/image')
      .set(bearer(admin))
      .attach('file', JPEG, 'a.jpg')
      .expect(404);
  });
});
