import { Injectable, Logger } from '@nestjs/common';
import type { SmsSender } from './sms-sender.js';

/**
 * Development only: prints messages (including sign-in codes) to the log.
 * Startup refuses this provider when NODE_ENV=production (see config/env.ts).
 */
@Injectable()
export class ConsoleSmsSender implements SmsSender {
  private readonly logger = new Logger('SMS');

  send(toE164: string, message: string): Promise<void> {
    this.logger.log(`to ${toE164}: ${message}`);
    return Promise.resolve();
  }
}
