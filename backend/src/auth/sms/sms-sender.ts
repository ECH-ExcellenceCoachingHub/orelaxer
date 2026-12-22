/** Sends text messages. Swap the provider without touching the sign-in flow. */
export interface SmsSender {
  send(toE164: string, message: string): Promise<void>;
}

export const SMS_SENDER = Symbol('SMS_SENDER');
