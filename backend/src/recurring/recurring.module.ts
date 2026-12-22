import { Module } from '@nestjs/common';
import { SettingsController, SettingsService } from '../settings/settings.js';
import {
  AdminRecurringController,
  RecurringController,
} from './recurring.controller.js';
import { RecurringScheduler } from './recurring.scheduler.js';
import { RECURRING_CLOCK, RecurringService } from './recurring.service.js';

/** Platform settings and repeating baskets (phase 3). */
@Module({
  controllers: [
    SettingsController,
    RecurringController,
    AdminRecurringController,
  ],
  providers: [
    SettingsService,
    RecurringService,
    RecurringScheduler,
    { provide: RECURRING_CLOCK, useValue: () => new Date() },
  ],
})
export class RecurringModule {}
