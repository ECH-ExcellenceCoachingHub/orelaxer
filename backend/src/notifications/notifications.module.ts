import { Global, Logger, Module } from '@nestjs/common';
import { AppConfig } from '../config/app-config.service.js';
import {
  AdminAnnouncementsController,
  NotificationsController,
} from './notifications.controller.js';
import { NotificationsService } from './notifications.service.js';
import { FcmPushSender, LogPushSender, PUSH_SENDER } from './push-sender.js';

/** Push notifications. Global, so order code anywhere can send an update. */
@Global()
@Module({
  controllers: [NotificationsController, AdminAnnouncementsController],
  providers: [
    NotificationsService,
    {
      provide: PUSH_SENDER,
      inject: [AppConfig],
      useFactory: (config: AppConfig) => {
        const key = config.get('FIREBASE_SERVICE_ACCOUNT');
        if (!key) return new LogPushSender();
        try {
          return new FcmPushSender(key);
        } catch (e) {
          new Logger('Push').error(
            `FIREBASE_SERVICE_ACCOUNT can't be read, so pushes are only logged: ${String(e)}`,
          );
          return new LogPushSender();
        }
      },
    },
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
