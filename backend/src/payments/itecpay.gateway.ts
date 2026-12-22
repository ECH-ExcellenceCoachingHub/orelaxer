import { Injectable, Logger } from '@nestjs/common';
import { AppConfig } from '../config/app-config.service.js';
import type { PaymentMethod } from '../generated/prisma/enums.js';
import type {
  PaymentGateway,
  RequestOutcome,
  VerifyOutcome,
} from './gateway.js';

const PAID = new Set([
  'completed',
  'success',
  'successful',
  'paid',
  'approved',
]);
const FAILED = new Set([
  'failed',
  'failure',
  'rejected',
  'declined',
  'cancelled',
  'canceled',
  'expired',
  'error',
  'timeout',
]);

type Json = Record<string, unknown>;

class UnreadableResponse extends Error {
  constructor(
    message: string,
    /** True when the HTTP status was 2xx: the provider may have acted. */
    readonly outcomeUnknown: boolean,
  ) {
    super(message);
  }
}

/**
 * ITEC Pay mobile money (MTN MoMo and Airtel Money).
 *   POST /api2/pay     { amount, phone: 07XXXXXXXX, key, req_ref }
 *   POST /api2/verify  { action: 'status_check', req_ref, key }
 * The top-level `status: 200` only means the API call worked; the payment's
 * own status is in transaction_status / payment_status / data.status.
 * Callbacks are unsigned, so the server always re-verifies before trusting one.
 */
@Injectable()
export class ItecPayGateway implements PaymentGateway {
  readonly name = 'itecpay';
  private readonly logger = new Logger('ITEC Pay');

  constructor(private readonly config: AppConfig) {}

  async requestPayment(req: {
    reference: string;
    amountRwf: number;
    phone: string;
    method: PaymentMethod;
  }): Promise<RequestOutcome> {
    let body: Json;
    try {
      body = await this.post('/api2/pay', {
        amount: req.amountRwf,
        phone: toLocalPhone(req.phone),
        key: this.key(req.method),
        req_ref: req.reference,
      });
    } catch (e) {
      const reason = e instanceof Error ? e.message : String(e);
      if (e instanceof UnreadableResponse && !e.outcomeUnknown) {
        return { kind: 'rejected', reason };
      }
      this.logger.warn(`pay ${req.reference}: outcome unknown (${reason})`);
      return { kind: 'unknown', reason };
    }

    if (!callSucceeded(body)) {
      const data = asJson(body.data);
      const reason =
        str(data?.message) ??
        str(body.message) ??
        `Payment request refused (status ${str(body.status) ?? '?'})`;
      return { kind: 'rejected', reason };
    }
    const data = asJson(body.data);
    return {
      kind: 'accepted',
      providerTransactionId:
        str(data?.transaction_id) ?? str(data?.financial_transaction_id),
    };
  }

  async verify(req: {
    reference: string;
    method: PaymentMethod;
  }): Promise<VerifyOutcome> {
    let body: Json;
    try {
      body = await this.post('/api2/verify', {
        action: 'status_check',
        req_ref: req.reference,
        key: this.key(req.method),
      });
    } catch (e) {
      const reason = e instanceof Error ? e.message : String(e);
      this.logger.warn(`verify ${req.reference}: ${reason}`);
      return { state: 'pending', providerStatus: 'unreachable' };
    }
    return parseVerify(body);
  }

  private key(method: PaymentMethod): string {
    const key =
      method === 'mtn_momo'
        ? this.config.get('ITECPAY_API_KEY_MOBILE_MONEY')
        : this.config.get('ITECPAY_API_KEY_AIRTEL_MONEY');
    if (!key) throw new Error(`No ITEC Pay key configured for ${method}`);
    return key;
  }

  private async post(path: string, payload: Json): Promise<Json> {
    const url = new URL(path, this.config.get('ITECPAY_BASE_URL')).toString();
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20_000),
    });
    const text = await res.text();
    try {
      const parsed: unknown = JSON.parse(text);
      const json = asJson(parsed);
      if (!json) throw new Error('not an object');
      return json;
    } catch {
      throw new UnreadableResponse(
        `Unreadable response (HTTP ${res.status}): ${text.slice(0, 200)}`,
        res.ok,
      );
    }
  }
}

/** Exported for tests. */
export function parseVerify(body: Json): VerifyOutcome {
  const data = asJson(body.data);
  const raw = (
    str(body.transaction_status) ??
    str(data?.transaction_status) ??
    str(body.payment_status) ??
    str(data?.payment_status) ??
    str(data?.status) ??
    ''
  ).toLowerCase();

  const amount = Number(data?.amount ?? body.amount);
  return {
    state: PAID.has(raw) ? 'paid' : FAILED.has(raw) ? 'failed' : 'pending',
    providerStatus: raw || 'unknown',
    amountRwf: Number.isFinite(amount) && amount > 0 ? amount : undefined,
    providerTransactionId:
      str(data?.transaction_id) ?? str(body.transaction_id),
  };
}

function callSucceeded(body: Json): boolean {
  const s = body.status;
  if (s === 200 || s === true || s === 1) return true;
  return (
    typeof s === 'string' && ['success', 'ok', '200'].includes(s.toLowerCase())
  );
}

/** +250788123456 → 0788123456, the format ITEC Pay expects. */
export function toLocalPhone(e164: string): string {
  return e164.startsWith('+250') ? `0${e164.slice(4)}` : e164;
}

function asJson(v: unknown): Json | undefined {
  return v !== null && typeof v === 'object' && !Array.isArray(v)
    ? (v as Json)
    : undefined;
}

function str(v: unknown): string | undefined {
  if (typeof v === 'string' && v.trim()) return v.trim();
  if (typeof v === 'number') return String(v);
  return undefined;
}
