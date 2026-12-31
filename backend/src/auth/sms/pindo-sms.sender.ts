import { Logger } from '@nestjs/common';
import { maskPhone } from '../../common/phone.js';
import type { SmsSender } from './sms-sender.js';

export type PindoOptions = {
  /** API token from the Pindo dashboard. */
  token: string;
  /** Sender ID shown on the phone; Pindo must approve it first. */
  sender: string;
  baseUrl: string;
  /** For tests. */
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
};

/** Why Pindo refused, in words for the log. Never includes the message text. */
export class PindoError extends Error {
  constructor(
    readonly status: number,
    detail: string,
  ) {
    super(`Pindo answered ${status}: ${detail}`);
    this.name = 'PindoError';
  }
}

/**
 * Text messages through Pindo (docs.pindo.ai, Kigali): POST /v1/sms/ with a
 * Bearer token and { to, text, sender }; 201 when sent. Throws when Pindo
 * refuses, so sign-in can say the code wasn't sent; delivery and basket
 * messages catch it and log.
 * Logs show only the masked number, never the text (it may hold a code).
 */
export class PindoSmsSender implements SmsSender {
  private readonly logger = new Logger('SMS');
  private readonly fetch: typeof fetch;

  constructor(private readonly options: PindoOptions) {
    this.fetch = options.fetchImpl ?? fetch;
  }

  async send(toE164: string, message: string): Promise<void> {
    const url = `${this.options.baseUrl.replace(/\/+$/, '')}/v1/sms/`;
    let res: Response;
    try {
      res = await this.fetch(url, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${this.options.token}`,
          'content-type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({
          to: toE164,
          text: message,
          sender: this.options.sender,
        }),
        signal: AbortSignal.timeout(this.options.timeoutMs ?? 15_000),
      });
    } catch (e) {
      throw new PindoError(0, `could not reach Pindo (${String(e)})`);
    }
    if (!res.ok) {
      const detail = await reason(res);
      this.logger.error(`Not sent to ${maskPhone(toE164)}: ${detail}`);
      throw new PindoError(res.status, detail);
    }
    // 201: { sms_id, status, remaining_balance, ... }. Logged so a low balance shows in the logs.
    const sent = (await res.json().catch(() => null)) as {
      sms_id?: unknown;
      remaining_balance?: unknown;
    } | null;
    const id =
      typeof sent?.sms_id === 'string' || typeof sent?.sms_id === 'number'
        ? String(sent.sms_id)
        : 'no id';
    const balance =
      typeof sent?.remaining_balance === 'number'
        ? `, credit left ${sent.remaining_balance}`
        : '';
    this.logger.log(`Sent to ${maskPhone(toE164)} (${id}${balance})`);
  }
}

/** Pindo's own message when it gives one, else a hint for the usual causes. */
async function reason(res: Response): Promise<string> {
  const body: unknown = await res.json().catch(() => null);
  if (body && typeof body === 'object') {
    for (const key of ['message', 'error', 'detail']) {
      const v = (body as Record<string, unknown>)[key];
      if (typeof v === 'string' && v) return v.slice(0, 200);
    }
  }
  if (res.status === 401 || res.status === 403)
    return 'the token was refused (check PINDO_API_TOKEN)';
  if (res.status === 402) return 'not enough credit on the Pindo account';
  if (res.status === 409)
    return 'the number was refused (wrong format, or a country or network Pindo does not serve)';
  return res.statusText || 'unknown error';
}
