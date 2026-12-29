import { Injectable, Logger } from '@nestjs/common';
import { maskPhone } from '../../common/phone.js';
import type { SmsSender } from './sms-sender.js';

/**
 * No SMS company connected yet: messages are dropped. Only the fact is
 * logged, never the text or the full number.
 */
@Injectable()
export class NoSmsSender implements SmsSender {
  private readonly logger = new Logger('SMS');

  send(toE164: string): Promise<void> {
    this.logger.warn(
      `Not sent to ${maskPhone(toE164)}: no SMS provider (SMS_PROVIDER=none).`,
    );
    return Promise.resolve();
  }
}
