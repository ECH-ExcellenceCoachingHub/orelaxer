import { Global, Module } from '@nestjs/common';
import { ConsoleSmsSender } from './console-sms.sender.js';
import { SMS_SENDER } from './sms-sender.js';

/** Text messages for sign-in codes and basket reminders. One provider for the app. */
@Global()
@Module({
  providers: [{ provide: SMS_SENDER, useClass: ConsoleSmsSender }],
  exports: [SMS_SENDER],
})
export class SmsModule {}
