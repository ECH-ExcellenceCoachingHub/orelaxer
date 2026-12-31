import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { NotificationsService } from '../notifications/notifications.service.js';
import { mobileNetwork, normalizeRwandaPhone } from '../common/phone.js';
import { isUniqueViolation } from '../common/prisma-errors.js';
import { AppConfig } from '../config/app-config.service.js';
import type { Payment } from '../generated/prisma/client.js';
import type { PaymentMethod } from '../generated/prisma/enums.js';
import { OPEN_PAYMENT_STATES } from '../orders/orders.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  PAYMENT_GATEWAY,
  type PaymentGateway,
  type VerifyOutcome,
} from './gateway.js';

const NETWORK_FOR: Record<PaymentMethod, 'mtn' | 'airtel'> = {
  mtn_momo: 'mtn',
  airtel_money: 'airtel',
};

/**
 * Collects mobile money for orders.
 *
 * A payment's status (and the order's payment status) changes only after the
 * server has verified the outcome with the provider. Callbacks just trigger
 * that check. Every change is a conditional update, so a repeated callback or
 * two checks at the same moment can't apply an outcome twice.
 */
@Injectable()
export class PaymentsService {
  private readonly logger = new Logger('Payments');

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
    @Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGateway,
    private readonly notifications: NotificationsService,
  ) {}

  /** Asks the customer's phone to approve the order total. */
  async start(
    userId: string,
    orderId: string,
    input: { method: PaymentMethod; phone: string },
  ): Promise<Payment> {
    const phone = normalizeRwandaPhone(input.phone);
    if (!phone) throw new BadRequestException('Enter a Rwandan mobile number.');
    if (mobileNetwork(phone) !== NETWORK_FOR[input.method]) {
      throw new BadRequestException(
        input.method === 'mtn_momo'
          ? 'MTN MoMo needs an MTN number (078 or 079).'
          : 'Airtel Money needs an Airtel number (072 or 073).',
      );
    }

    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
    });
    if (!order) throw new NotFoundException('Order not found.');
    if (order.status === 'cancelled') {
      throw new ConflictException('This order was cancelled.');
    }
    if (order.paymentStatus === 'pending') {
      // An earlier attempt may have finished or timed out since; check first.
      await this.refreshPendingForOrder(order.id);
    }

    let payment: Payment;
    try {
      payment = await this.prisma.$transaction(async (tx) => {
        const gate = await tx.order.updateMany({
          where: {
            id: order.id,
            status: { not: 'cancelled' },
            paymentStatus: { in: [...OPEN_PAYMENT_STATES] },
          },
          data: { paymentStatus: 'pending' },
        });
        // The message is filled in below, once outside the transaction.
        if (gate.count === 0) throw new ConflictException();

        return tx.payment.create({
          data: {
            orderId: order.id,
            provider: this.gateway.name,
            method: input.method,
            amountRwf: order.totalRwf,
            reference: randomUUID(),
            payerPhone: phone,
          },
        });
      });
    } catch (e) {
      if (isUniqueViolation(e)) {
        throw new ConflictException(
          'A payment for this order is already waiting.',
        );
      }
      if (e instanceof ConflictException) {
        throw new ConflictException(await this.notPayableMessage(order.id));
      }
      throw e;
    }

    const outcome = await this.gateway.requestPayment({
      reference: payment.reference,
      amountRwf: payment.amountRwf,
      phone,
      method: payment.method,
    });

    if (outcome.kind === 'rejected') {
      await this.markFailed(payment, outcome.reason, 'rejected');
    } else {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          providerTransactionId:
            outcome.kind === 'accepted'
              ? outcome.providerTransactionId
              : undefined,
          lastProviderStatus:
            outcome.kind === 'accepted' ? 'requested' : 'unknown',
        },
      });
    }
    return this.prisma.payment.findUniqueOrThrow({ where: { id: payment.id } });
  }

  /** Re-checks one payment with the provider (apps poll this while waiting). */
  async refresh(userId: string, paymentId: string): Promise<Payment> {
    const payment = await this.prisma.payment.findFirst({
      where: { id: paymentId, order: { userId } },
    });
    if (!payment) throw new NotFoundException('Payment not found.');
    if (payment.status === 'pending') await this.verifyAndSettle(payment);
    return this.prisma.payment.findUniqueOrThrow({ where: { id: payment.id } });
  }

  /**
   * Provider callback. Its content is never trusted: it only tells us which
   * payment to re-verify. Unknown references are ignored.
   */
  async handleCallback(body: Record<string, unknown>): Promise<void> {
    const data =
      body.data && typeof body.data === 'object'
        ? (body.data as Record<string, unknown>)
        : {};
    const reference = firstString(body.req_ref, body.reference, data.req_ref);
    const transactionId = firstString(body.transaction_id, data.transaction_id);
    if (!reference && !transactionId) return;

    const payment = await this.prisma.payment.findFirst({
      where: reference
        ? { reference }
        : { providerTransactionId: transactionId },
    });
    if (!payment) {
      this.logger.warn(
        `callback for unknown payment ${reference ?? transactionId}`,
      );
      return;
    }
    await this.verifyAndSettle(payment);
  }

  private async refreshPendingForOrder(orderId: string): Promise<void> {
    const pending = await this.prisma.payment.findMany({
      where: { orderId, status: 'pending' },
    });
    for (const p of pending) await this.verifyAndSettle(p);
  }

  /** Applies the provider's verified answer. Safe to call any number of times. */
  async verifyAndSettle(payment: Payment): Promise<void> {
    const outcome = await this.gateway.verify({
      reference: payment.reference,
      method: payment.method,
    });
    await this.settle(payment, outcome);
  }

  private async settle(
    payment: Payment,
    outcome: VerifyOutcome,
  ): Promise<void> {
    if (outcome.state === 'paid') {
      if (
        outcome.amountRwf !== undefined &&
        outcome.amountRwf !== payment.amountRwf
      ) {
        this.logger.error(
          `payment ${payment.id}: provider reports RWF ${outcome.amountRwf}, expected ${payment.amountRwf}. Left for review.`,
        );
        await this.prisma.payment.update({
          where: { id: payment.id },
          data: { lastProviderStatus: `amount_mismatch:${outcome.amountRwf}` },
        });
        return;
      }
      await this.markPaid(payment, outcome);
      return;
    }

    if (outcome.state === 'failed') {
      await this.markFailed(
        payment,
        'The payment was not approved.',
        outcome.providerStatus,
      );
      return;
    }

    const ageMs = Date.now() - payment.createdAt.getTime();
    if (
      payment.status === 'pending' &&
      ageMs > this.config.get('PAYMENT_PENDING_MINUTES') * 60_000
    ) {
      await this.markExpired(payment, outcome.providerStatus);
      return;
    }
    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { lastProviderStatus: outcome.providerStatus },
    });
  }

  private async markPaid(
    payment: Payment,
    outcome: VerifyOutcome,
  ): Promise<void> {
    let paid = false;
    await this.prisma.$transaction(async (tx) => {
      // Also from failed/expired: if the provider says the money was taken
      // (a late approval), we record it rather than lose it.
      const updated = await tx.payment.updateMany({
        where: {
          id: payment.id,
          status: { in: ['pending', 'failed', 'expired'] },
        },
        data: {
          status: 'paid',
          paidAt: new Date(),
          failureReason: null,
          lastProviderStatus: outcome.providerStatus,
          providerTransactionId:
            outcome.providerTransactionId ?? payment.providerTransactionId,
        },
      });
      if (updated.count === 0) return; // already settled

      const order = await tx.order.findUniqueOrThrow({
        where: { id: payment.orderId },
        select: { paymentStatus: true, status: true },
      });
      if (order.paymentStatus === 'paid' || order.status === 'cancelled') {
        this.logger.error(
          `payment ${payment.id} succeeded but order ${payment.orderId} is ${order.status}/${order.paymentStatus}: refund needed.`,
        );
      }
      await tx.order.update({
        where: { id: payment.orderId },
        data: { paymentStatus: 'paid' },
      });
      paid = true;
    });
    if (paid) {
      await this.notifications.notifyOrder(payment.orderId, {
        kind: 'paid',
        totalRwf: payment.amountRwf,
      });
    }
  }

  private async markFailed(
    payment: Payment,
    reason: string,
    providerStatus: string,
  ): Promise<void> {
    await this.closePending(payment, 'failed', {
      failureReason: reason.slice(0, 300),
      lastProviderStatus: providerStatus,
    });
  }

  private async markExpired(
    payment: Payment,
    providerStatus: string,
  ): Promise<void> {
    await this.closePending(payment, 'expired', {
      failureReason: 'The payment was not approved in time.',
      lastProviderStatus: providerStatus,
    });
  }

  private async closePending(
    payment: Payment,
    status: 'failed' | 'expired',
    data: { failureReason: string; lastProviderStatus: string },
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const updated = await tx.payment.updateMany({
        where: { id: payment.id, status: 'pending' },
        data: { status, ...data },
      });
      if (updated.count === 0) return;
      await tx.order.updateMany({
        where: { id: payment.orderId, paymentStatus: 'pending' },
        data: { paymentStatus: status },
      });
    });
  }

  private async notPayableMessage(orderId: string): Promise<string> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: { paymentStatus: true, status: true },
    });
    if (order?.status === 'cancelled') return 'This order was cancelled.';
    if (order?.paymentStatus === 'paid') return 'This order is already paid.';
    if (order?.paymentStatus === 'pending') {
      return 'A payment is waiting for approval on your phone. Approve it, or try again in a few minutes.';
    }
    return 'This order cannot be paid right now.';
  }
}

function firstString(...values: unknown[]): string | undefined {
  for (const v of values) {
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return undefined;
}
