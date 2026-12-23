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

/** Largest product photo accepted. */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
