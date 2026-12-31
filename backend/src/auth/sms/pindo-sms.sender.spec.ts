import { PindoError, PindoSmsSender } from './pindo-sms.sender.js';

function sender(respond: () => Response | Promise<Response>) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetchImpl = ((url: string, init: RequestInit) => {
    calls.push({ url, init });
    return Promise.resolve(respond());
  }) as unknown as typeof fetch;
  const pindo = new PindoSmsSender({
    token: 'secret-token',
    sender: 'SmartMarket',
    baseUrl: 'https://api.pindo.test/',
    fetchImpl,
  });
  return { pindo, calls };
}

describe('PindoSmsSender', () => {
  it('posts the number, text and sender with the token', async () => {
    const { pindo, calls } = sender(
      () => new Response(JSON.stringify({ sms_id: 1 }), { status: 201 }),
    );
    await pindo.send('+250788123456', 'Your order is on its way.');
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('https://api.pindo.test/v1/sms/');
    expect(calls[0].init.method).toBe('POST');
    expect(
      (calls[0].init.headers as Record<string, string>).authorization,
    ).toBe('Bearer secret-token');
    expect(JSON.parse(calls[0].init.body as string)).toEqual({
      to: '+250788123456',
      text: 'Your order is on its way.',
      sender: 'SmartMarket',
    });
  });

  it("throws with Pindo's reason when it refuses", async () => {
    const { pindo } = sender(
      () =>
        new Response(JSON.stringify({ message: 'Insufficient balance' }), {
          status: 402,
        }),
    );
    await expect(pindo.send('+250788123456', 'x')).rejects.toThrow(
      /402: Insufficient balance/,
    );
  });

  it('explains a refused token when Pindo gives no message', async () => {
    const { pindo } = sender(() => new Response('', { status: 401 }));
    await expect(pindo.send('+250788123456', 'x')).rejects.toThrow(
      /PINDO_API_TOKEN/,
    );
  });

  it('throws when Pindo cannot be reached', async () => {
    const { pindo } = sender(() => {
      throw new TypeError('fetch failed');
    });
    await expect(pindo.send('+250788123456', 'x')).rejects.toBeInstanceOf(
      PindoError,
    );
  });
});
