export type ImageType = { ext: 'jpg' | 'png' | 'webp'; contentType: string };

/**
 * The image type from the file's first bytes. The name and the browser's
 * stated type are not trusted: anything that isn't really a JPEG, PNG or
 * WebP gives null.
 */
export function sniffImage(bytes: Buffer): ImageType | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return { ext: 'jpg', contentType: 'image/jpeg' };
  }
  if (
    bytes.length >= 8 &&
    bytes
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return { ext: 'png', contentType: 'image/png' };
  }
  if (
    bytes.length >= 12 &&
    bytes.toString('ascii', 0, 4) === 'RIFF' &&
    bytes.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { ext: 'webp', contentType: 'image/webp' };
  }
  return null;
}

/** Largest photo accepted (products and website photos). */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/**
 * Width and height in pixels, read from the file's header, or null when the
 * header can't be read. Used so the website can reserve the right space.
 */
export function imageSize(
  bytes: Buffer,
  type: ImageType,
): { width: number; height: number } | null {
  const ok = (width: number, height: number) =>
    width > 0 && height > 0 ? { width, height } : null;
  try {
    if (type.ext === 'png') {
      return ok(bytes.readUInt32BE(16), bytes.readUInt32BE(20));
    }
    if (type.ext === 'webp') {
      const chunk = bytes.toString('ascii', 12, 16);
      if (chunk === 'VP8 ') {
        return ok(
          bytes.readUInt16LE(26) & 0x3fff,
          bytes.readUInt16LE(28) & 0x3fff,
        );
      }
      if (chunk === 'VP8L') {
        const [b0, b1, b2, b3] = bytes.subarray(21, 25);
        return ok(
          1 + (((b1 & 0x3f) << 8) | b0),
          1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)),
        );
      }
      if (chunk === 'VP8X') {
        return ok(1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3));
      }
      return null;
    }
    // JPEG: walk the segments to the frame header (SOFn).
    let i = 2;
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 0xff) return null;
      const marker = bytes[i + 1];
      if (marker === 0xff) {
        i += 1;
        continue;
      }
      const isFrame =
        marker >= 0xc0 &&
        marker <= 0xcf &&
        marker !== 0xc4 &&
        marker !== 0xc8 &&
        marker !== 0xcc;
      if (isFrame) {
        return ok(bytes.readUInt16BE(i + 7), bytes.readUInt16BE(i + 5));
      }
      i += 2 + bytes.readUInt16BE(i + 2);
    }
    return null;
  } catch {
    return null;
  }
}
