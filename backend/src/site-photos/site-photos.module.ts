import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module.js';
import {
  AdminSitePhotosController,
  SitePhotosController,
} from './site-photos.controller.js';

/** Website photos the admin can replace. */
@Module({
  imports: [StorageModule],
  controllers: [SitePhotosController, AdminSitePhotosController],
})
export class SitePhotosModule {}
