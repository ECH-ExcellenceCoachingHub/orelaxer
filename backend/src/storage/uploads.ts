import {
  BadRequestException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { sniffImage, type ImageType } from './image-type.js';
import type { ObjectStore } from './object-store.js';

/** What multer hands over for one in-memory upload. */
export type Upload = { buffer: Buffer; size: number };

/** The configured store, or 503 when file storage isn't set up. */
export function requireStore(store: ObjectStore | null): ObjectStore {
  if (!store) {
    throw new ServiceUnavailableException(
      "Uploads aren't set up: the file storage settings are missing.",
    );
  }
  return store;
}

/** The photo's real type, checked from its bytes; 400 when it isn't one. */
export function requirePhoto(file: Upload | undefined): ImageType {
  if (!file?.buffer?.length) {
    throw new BadRequestException('Choose a photo to upload.');
  }
  const type = sniffImage(file.buffer);
  if (!type) throw new BadRequestException('Use a JPEG, PNG or WebP photo.');
  return type;
}

/** Deletes a file we stored; other URLs (and failures) are left alone. */
export async function removeStored(
  store: ObjectStore | null,
  url: string | null,
  logger: Logger,
): Promise<void> {
  const key = url && store ? store.keyOf(url) : null;
  if (!store || !key) return;
  await store.delete(key).catch((e: unknown) => {
    // The change is already saved; a leftover file only costs storage.
    logger.warn(`Could not delete ${key}: ${String(e)}`);
  });
}
