/**
 * Website photos end to end: admin replaces a photo, edits its text, and
 * puts the website's own back; the website reads the list without signing in.
 */
import {
  bearer,
  createTestApp,
  noTestDb,
  type Session,
  type TestApp,
} from './helpers.js';

/** Real 3 × 2 pixel images. */
const JPEG = Buffer.from(
  '/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAACAAMDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFAEBAAAAAAAAAAAAAAAAAAAABv/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AJAAnHX/2Q==',
  'base64',
);
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAMAAAACCAIAAAASFvFNAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAEElEQVQImWMwTpsJQQxwFgBFaActajB43AAAAABJRU5ErkJggg==',
  'base64',
);

type SitePhoto = {
  key: string;
  imageUrl: string;
  width: number;
  height: number;
  caption: string | null;
  credit: string | null;
  alt: string | null;
};

describe.skipIf(noTestDb)('site photos (e2e)', () => {
  let t: TestApp;
  let admin: Session;
  let customer: Session;

  beforeAll(async () => {
    t = await createTestApp();
    admin = await t.signInAdmin('+250788000012');
    customer = await t.signIn('+250788111998');
  });
  afterAll(async () => {
    await t?.app.close();
  });

  const save = (who: Session, key: string) =>
    t.http().post(`/v1/admin/site-photos/${key}`).set(bearer(who));

  it('only admins can change photos', async () => {
    await save(customer, 'kivu-jetty')
      .attach('file', JPEG, 'a.jpg')
      .expect(403);
    await t.http().delete('/v1/admin/site-photos/kivu-jetty').expect(401);
  });

  it('refuses bad names, non-images and text-only changes to an unreplaced photo', async () => {
    await save(admin, 'Not_A_Key').attach('file', JPEG, 'a.jpg').expect(400);
    await save(admin, 'kivu-jetty')
      .attach('file', Buffer.from('<svg/>'), 'a.jpg')
      .expect(400);
    await save(admin, 'kivu-jetty').field('caption', 'Hello').expect(400);
    expect(t.files.files.size).toBe(0);
  });

  it('replaces, edits and restores a photo; the website sees each change', async () => {
    const first = (
      await save(admin, 'kivu-jetty')
        .attach('file', JPEG, 'a.jpg')
        .field('caption', 'Our boat at sunrise')
        .field('credit', 'ORELAXER')
        .expect(200)
    ).body as SitePhoto;
    expect(first).toMatchObject({
      key: 'kivu-jetty',
      width: 3,
      height: 2,
      caption: 'Our boat at sunrise',
      credit: 'ORELAXER',
      alt: null,
    });
    expect(first.imageUrl).toMatch(
      /^https:\/\/files\.test\/site-photos\/kivu-jetty\/[0-9a-f-]+\.jpg$/,
    );

    const list = await t.http().get('/v1/site-photos').expect(200);
    expect(list.body).toEqual([expect.objectContaining({ key: 'kivu-jetty' })]);

    // Text only: the photo stays; an empty caption gives the website's own back.
    const edited = (
      await save(admin, 'kivu-jetty')
        .field('caption', '')
        .field('alt', 'A wooden boat on the lake')
        .expect(200)
    ).body as SitePhoto;
    expect(edited).toMatchObject({
      imageUrl: first.imageUrl,
      caption: null,
      alt: 'A wooden boat on the lake',
    });

    // A new file replaces the old one in storage.
    const second = (
      await save(admin, 'kivu-jetty').attach('file', PNG, 'b.png').expect(200)
    ).body as SitePhoto;
    expect(second.imageUrl).toMatch(/\.png$/);
    expect(t.files.files.size).toBe(1);

    await t
      .http()
      .delete('/v1/admin/site-photos/kivu-jetty')
      .set(bearer(admin))
      .expect(204);
    expect(t.files.files.size).toBe(0);
    expect((await t.http().get('/v1/site-photos').expect(200)).body).toEqual(
      [],
    );
    await t
      .http()
      .delete('/v1/admin/site-photos/kivu-jetty')
      .set(bearer(admin))
      .expect(404);
  });
});
