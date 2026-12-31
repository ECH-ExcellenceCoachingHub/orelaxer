import { Global, Module } from '@nestjs/common';
import { AppConfig } from '../../config/app-config.service.js';
import { ConsoleSmsSender } from './console-sms.sender.js';
import { NoSmsSender } from './no-sms.sender.js';
import { PindoSmsSender } from './pindo-sms.sender.js';
import { SMS_SENDER } from './sms-sender.js';

/** Text messages for sign-in codes and basket reminders. One provider for the app. */
@Global()
@Module({
  providers: [
    {
      provide: SMS_SENDER,
      inject: [AppConfig],
      useFactory: (config: AppConfig) => {
        switch (config.get('SMS_PROVIDER')) {
          case 'none':
            return new NoSmsSender();
          case 'pindo':
            // env.ts refuses to start without the token and sender.
            return new PindoSmsSender({
              token: config.get('PINDO_API_TOKEN')!,
              sender: config.get('PINDO_SENDER')!,
              baseUrl: config.get('PINDO_BASE_URL'),
            });
          default:
            return new ConsoleSmsSender();
        }
      },
    },
  ],
  exports: [SMS_SENDER],
})
export class SmsModule {}
