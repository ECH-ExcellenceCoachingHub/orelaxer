import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module.js';
import { SmsModule } from './auth/sms/sms.module.js';
import { AppConfigModule } from './config/config.module.js';
import { DispatchModule } from './dispatch/dispatch.module.js';
import { HealthController } from './health/health.controller.js';
import { MallModule } from './mall.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { RecurringModule } from './recurring/recurring.module.js';
import { SitePhotosModule } from './site-photos/site-photos.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { UsersController } from './users/users.controller.js';

@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    // Default: 120 requests a minute per client; sign-in routes are stricter.
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 120 }]),
    SmsModule,
    AuthModule,
    MallModule,
    RecurringModule,
    DispatchModule,
    SitePhotosModule,
    NotificationsModule,
  ],
  controllers: [HealthController, UsersController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
