import { testConfig } from '../testing/test-config.js';
import {
  ItecPayGateway,
  parseVerify,
  toLocalPhone,
} from './itecpay.gateway.js';

const config = testConfig({
  PAYMENT_PROVIDER: 'itecpay',
  ITECPAY_API_KEY_MOBILE_MONEY: 'mtn-key',
  ITECPAY_API_KEY_AIRTEL_MONEY: 'airtel-key',
});

function respond(body: unknown, status = 200) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(typeof body === 'string' ? body : JSON.stringify(body), {
      status,
    }),
  );
}

afterEach(() => vi.restoreAllMocks());

/** The URL and JSON body of the n-th fetch call. */
function sent(fetch: ReturnType<typeof respond>, n = 0) {
  const [url, init] = fetch.mock.calls[n];
  return {
    url: url instanceof Request ? url.url : url.toString(),
    body: JSON.parse(init?.body as string) as unknown,
  };
}

describe('ItecPayGateway.requestPayment', () => {
  const req = {
    reference: 'ref-1',
    amountRwf: 12_500,
    phone: '+250788123456',
    method: 'mtn_momo' as const,
  };

  it('sends the local phone format, the amount, the key for the network and our reference', async () => {
    const fetch = respond({ status: 200, data: { transaction_id: 'tx-9' } });
    const out = await new ItecPayGateway(config).requestPayment(req);

    expect(out).toEqual({ kind: 'accepted', providerTransactionId: 'tx-9' });
    const call = sent(fetch);
    expect(call.url).toBe('https://pay.itecpay.rw/api2/pay');
    expect(call.body).toEqual({
      amount: 12_500,
      phone: '0788123456',
      key: 'mtn-key',
      req_ref: 'ref-1',
    });
  });

  it('uses the Airtel key for Airtel Money', async () => {
    const fetch = respond({ status: 'success' });
    await new ItecPayGateway(config).requestPayment({
      ...req,
      phone: '+250731234567',
      method: 'airtel_money',
    });
    expect(sent(fetch).body).toMatchObject({
      key: 'airtel-key',
    });
  });

  it('reports a refusal with the provider message', async () => {
    respond({ status: 400, data: { message: 'Insufficient balance' } });
    await expect(
      new ItecPayGateway(config).requestPayment(req),
    ).resolves.toEqual({
      kind: 'rejected',
      reason: 'Insufficient balance',
    });
  });

  it('treats an unreadable 2xx as unknown, never as failed (the prompt may have gone out)', async () => {
    respond('<html>gateway</html>', 200);
    const out = await new ItecPayGateway(config).requestPayment(req);
    expect(out.kind).toBe('unknown');
  });

  it('treats an unreadable error response as rejected', async () => {
    respond('Bad Gateway', 502);
    const out = await new ItecPayGateway(config).requestPayment(req);
    expect(out.kind).toBe('rejected');
  });

  it('treats a network failure as unknown', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(
      new TypeError('fetch failed'),
    );
    const out = await new ItecPayGateway(config).requestPayment(req);
    expect(out.kind).toBe('unknown');
  });
});

describe('parseVerify', () => {
  it('does not treat the API call status 200 as a payment success', () => {
    expect(parseVerify({ status: 200 }).state).toBe('pending');
  });

  it.each([
    [{ status: 200, data: { status: 'SUCCESSFUL', amount: '12500' } }, 'paid'],
    [{ transaction_status: 'completed' }, 'paid'],
    [{ data: { payment_status: 'approved' } }, 'paid'],
    [{ status: 200, data: { status: 'FAILED' } }, 'failed'],
    [{ data: { status: 'cancelled' } }, 'failed'],
    [{ data: { status: 'PENDING' } }, 'pending'],
    [{ data: { status: 'processing' } }, 'pending'],
  ])('%j → %s', (body, state) => {
    expect(parseVerify(body).state).toBe(state);
  });

  it('reads the amount and transaction id', () => {
    expect(
      parseVerify({
        data: { status: 'successful', amount: '12500', transaction_id: 'tx-1' },
      }),
    ).toMatchObject({ amountRwf: 12_500, providerTransactionId: 'tx-1' });
  });

  it('verify falls back to pending when ITEC Pay is unreachable', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(
      new TypeError('fetch failed'),
    );
    const out = await new ItecPayGateway(config).verify({
      reference: 'ref-1',
      method: 'mtn_momo',
    });
    expect(out).toEqual({ state: 'pending', providerStatus: 'unreachable' });
  });
});

describe('toLocalPhone', () => {
  it('turns E.164 into 07XXXXXXXX', () => {
    expect(toLocalPhone('+250788123456')).toBe('0788123456');
  });
});
