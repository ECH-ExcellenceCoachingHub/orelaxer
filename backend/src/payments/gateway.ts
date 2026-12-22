import type { PaymentMethod } from '../generated/prisma/enums.js';

/** What the provider said when asked to start a collection. */
export type RequestOutcome =
  /** The customer is being prompted on their phone. */
  | { kind: 'accepted'; providerTransactionId?: string }
  /** The provider refused; no money will move. */
  | { kind: 'rejected'; reason: string }
  /**
   * We couldn't read the answer (timeout, unreadable body). The prompt may
   * still reach the phone, so the payment stays pending and is verified later.
   */
  | { kind: 'unknown'; reason: string };

/** The provider's verified view of a payment. */
export type VerifyOutcome = {
  state: 'paid' | 'failed' | 'pending';
  /** The provider's raw status word, kept for support. */
  providerStatus: string;
  amountRwf?: number;
  providerTransactionId?: string;
};

export interface PaymentGateway {
  readonly name: string;
  requestPayment(req: {
    reference: string;
    amountRwf: number;
    /** E.164, e.g. +250788123456 */
    phone: string;
    method: PaymentMethod;
  }): Promise<RequestOutcome>;
  verify(req: {
    reference: string;
    method: PaymentMethod;
  }): Promise<VerifyOutcome>;
}

export const PAYMENT_GATEWAY = Symbol('PAYMENT_GATEWAY');
