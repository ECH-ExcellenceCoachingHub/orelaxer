import { imageSize, sniffImage } from './image-type.js';
import { MemoryObjectStore } from './object-store.js';

describe('sniffImage', () => {
  it('knows JPEG, PNG and WebP from their first bytes', () => {
    expect(sniffImage(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]))?.ext).toBe(
      'jpg',
    );
    expect(
      sniffImage(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]),
      )?.contentType,
    ).toBe('image/png');
    expect(sniffImage(Buffer.from('RIFF\0\0\0\0WEBPVP8 ', 'binary'))?.ext).toBe(
      'webp',
    );
  });

  it('refuses anything else, whatever it is called', () => {
    expect(
      sniffImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')),
    ).toBeNull();
    expect(sniffImage(Buffer.from('GIF89a'))).toBeNull();
    expect(sniffImage(Buffer.alloc(0))).toBeNull();
  });
});

/** 3 × 2 pixel images, made with sharp. */
const SAMPLES = {
  jpg: '/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAACAAMDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFAEBAAAAAAAAAAAAAAAAAAAABv/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AJAAnHX/2Q==',
  png: 'iVBORw0KGgoAAAANSUhEUgAAAAMAAAACCAIAAAASFvFNAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAEElEQVQImWMwTpsJQQxwFgBFaActajB43AAAAABJRU5ErkJggg==',
  webp: 'UklGRjgAAABXRUJQVlA4ICwAAADwAQCdASoDAAIAAUAmJaACdLoB+AAETAAA/u+9V/43bjDfgu/33oDeBgAAAA==',
  webpLossless: 'UklGRh4AAABXRUJQVlA4TBEAAAAvAkAAAAdQs840s/+BiOh/AAA=',
  webpAlpha:
    'UklGRkYAAABXRUJQVlA4WAoAAAAQAAAAAgAAAQAAQUxQSAcAAAAQgICAgICAAFZQOCAYAAAAMAEAnQEqAwACAAFAJiWkAANwAP79IFAA',
};

describe('imageSize', () => {
  it('reads width and height from JPEG, PNG and every kind of WebP', () => {
    for (const [name, b64] of Object.entries(SAMPLES)) {
      const bytes = Buffer.from(b64, 'base64');
      const type = sniffImage(bytes);
      expect(type, name).not.toBeNull();
      expect(imageSize(bytes, type!), name).toEqual({ width: 3, height: 2 });
    }
  });

  it('gives null for a header it cannot read', () => {
    expect(
      imageSize(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]), {
        ext: 'jpg',
        contentType: 'image/jpeg',
      }),
    ).toBeNull();
  });
});

describe('object store URLs', () => {
  it('maps keys to public URLs and back, and ignores other URLs', () => {
    const store = new MemoryObjectStore('https://d1.cloudfront.net/');
    const url = store.publicUrl('products/a/b.jpg');
    expect(url).toBe('https://d1.cloudfront.net/products/a/b.jpg');
    expect(store.keyOf(url)).toBe('products/a/b.jpg');
    expect(store.keyOf('https://d1.cloudfront.net.evil.test/x.jpg')).toBeNull();
    expect(store.keyOf('https://example.com/products/a/b.jpg')).toBeNull();
  });
});
