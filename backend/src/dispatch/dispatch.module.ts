import { Module } from '@nestjs/common';
import {
  AdminDispatchController,
  DriverController,
  TrackingController,
} from './dispatch.controller.js';
import { DISPATCH_CLOCK, DispatchService } from './dispatch.service.js';

/** Dispatch, the driver app and delivery tracking (phase 4). */
@Module({
  controllers: [AdminDispatchController, DriverController, TrackingController],
  providers: [
    DispatchService,
    { provide: DISPATCH_CLOCK, useValue: () => new Date() },
  ],
})
export class DispatchModule {}
