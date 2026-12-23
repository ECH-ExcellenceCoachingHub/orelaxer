import { Module } from '@nestjs/common';
import { OBJECT_STORE, objectStoreProvider } from './object-store.js';

/** File storage (S3 behind CloudFront), shared by product and website photos. */
@Module({
  providers: [objectStoreProvider],
  exports: [OBJECT_STORE],
})
export class StorageModule {}
