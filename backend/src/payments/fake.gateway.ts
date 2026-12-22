import { Injectable, Logger } from '@nestjs/common';
import type { PaymentMethod } from '../generated/prisma/enums.js';
import type {
  PaymentGateway,
  RequestOutcome,
  VerifyOutcome,
} from './gateway.js';

/**
 * Development and tests only (refused in production by config/env.ts).
 * Every payment is approved, except when the payer phone ends in 0, which is
 * declined. Memory only: after a restart, earlier payments stay pending.
 */
@Injectable()
export class FakeGateway implements PaymentGateway {
  readonly name = 'fake';
  private readonly logger = new Logger('FakePayments');
  private readonly payments = new Map<
    string,
    { phone: string; amountRwf: number }
  >();

  requestPayment(req: {
    reference: string;
    amountRwf: number;
    phone: string;
    method: PaymentMethod;
  }): Promise<RequestOutcome> {
    this.payments.set(req.reference, {
      phone: req.phone,
      amountRwf: req.amountRwf,
    });
    this.logger.log(
      `asked ${req.phone} to approve RWF ${req.amountRwf} (${req.method}); ` +
        (req.phone.endsWith('0') ? 'will decline' : 'will approve'),
    );
    return Promise.resolve({
      kind: 'accepted',
      providerTransactionId: `fake-${req.reference}`,
    });
  }

  verify(req: {
    reference: string;
    method: PaymentMethod;
  }): Promise<VerifyOutcome> {
    const p = this.payments.get(req.reference);
    if (!p)
      return Promise.resolve({ state: 'pending', providerStatus: 'unknown' });
    return Promise.resolve(
      p.phone.endsWith('0')
        ? { state: 'failed', providerStatus: 'declined' }
        : {
            state: 'paid',
            providerStatus: 'successful',
            amountRwf: p.amountRwf,
            providerTransactionId: `fake-${req.reference}`,
          },
    );
  }
}
