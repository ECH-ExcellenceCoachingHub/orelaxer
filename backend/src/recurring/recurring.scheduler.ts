import {
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { AppConfig } from '../config/app-config.service.js';
import { RecurringService } from './recurring.service.js';

/**
 * Runs the repeating-basket deadline job every RECURRING_RUN_SECONDS (0 turns
 * it off, as in tests). Runs never overlap on one server, and the job itself
 * is safe when several servers run it.
 */
@Injectable()
export class RecurringScheduler
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private readonly logger = new Logger('Recurring');
  private timer?: NodeJS.Timeout;
  private running = false;

  constructor(
    private readonly config: AppConfig,
    private readonly recurring: RecurringService,
  ) {}

  onApplicationBootstrap(): void {
    const seconds = this.config.get('RECURRING_RUN_SECONDS');
    if (seconds === 0) return;
    this.timer = setInterval(() => void this.tick(), seconds * 1000);
    this.timer.unref();
  }

  onApplicationShutdown(): void {
    clearInterval(this.timer);
  }

  private async tick(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      const r = await this.recurring.runDue();
      if (r.ordered || r.missed || r.skipped || r.reminded || r.resumed) {
        this.logger.log(
          `run: ${r.ordered} ordered, ${r.missed} missed, ${r.skipped} skipped, ${r.reminded} reminded, ${r.resumed} resumed`,
        );
      }
    } catch (e) {
      this.logger.error(`run failed: ${String(e)}`);
    } finally {
      this.running = false;
    }
  }
}
