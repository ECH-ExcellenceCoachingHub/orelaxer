import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../auth/decorators.js';
import { PaymentsService } from './payments.service.js';

/**
 * ITEC Pay posts here when a payment changes. Callbacks are unsigned, so the
 * body only says which payment to re-check; the outcome always comes from a
 * fresh verify call to ITEC Pay. Always answers 200 so the provider stops
 * retrying, and never reveals whether a reference exists.
 */
@ApiTags('payments')
@Public()
@Controller('payments/itecpay')
export class PaymentsCallbackController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('callback')
  @HttpCode(200)
  @Throttle({ default: { limit: 120, ttl: 60_000 } })
  @ApiOkResponse({ schema: { example: { received: true } } })
  async callback(@Body() body: unknown): Promise<{ received: true }> {
    if (body !== null && typeof body === 'object' && !Array.isArray(body)) {
      await this.payments.handleCallback(body as Record<string, unknown>);
    }
    return { received: true };
  }
}
