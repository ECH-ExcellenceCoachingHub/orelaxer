import { Global, Module } from '@nestjs/common';
import { AppConfig } from '../../config/app-config.service.js';
import { ConsoleSmsSender } from './console-sms.sender.js';
import { NoSmsSender } from './no-sms.sender.js';
import { SMS_SENDER } from './sms-sender.js';

/** Text messages for sign-in codes and basket reminders. One provider for the app. */
@Global()
@Module({
  providers: [
    {
      provide: SMS_SENDER,
      inject: [AppConfig],
      useFactory: (config: AppConfig) =>
        config.get('SMS_PROVIDER') === 'none'
          ? new NoSmsSender()
          : new ConsoleSmsSender(),
    },
  ],
  exports: [SMS_SENDER],
})
export class SmsModule {}
