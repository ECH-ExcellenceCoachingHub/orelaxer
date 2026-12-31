import { Logger } from '@nestjs/common';
import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getMessaging, type Message } from 'firebase-admin/messaging';

export const PUSH_SENDER = Symbol('PUSH_SENDER');

/** Android notification channels the app creates; people can mute each one. */
export type PushChannel = 'new_products' | 'orders';

export type Push = {
  title: string;
  body: string;
  /** Shown large in the notification (Android "big picture"). https only. */
  imageUrl?: string | null;
  channel: PushChannel;
  /** Read by the app when the notification is opened. Strings only. */
  data: Record<string, string>;
};

/** Sends push notifications. Failures never throw: a push is a courtesy. */
export interface PushSender {
  /** To every phone subscribed to an FCM topic. */
  toTopic(topic: string, push: Push): Promise<void>;
  /** To these phones. Returns the tokens FCM says no longer exist. */
  toTokens(tokens: string[], push: Push): Promise<string[]>;
}

/** Topic for new-product announcements, one per language the app speaks. */
export const productsTopic = (language: 'en' | 'rw') =>
  `new-products-${language}`;

/** The FCM message for one push; the same shape for topics and tokens. */
export function fcmMessage(
  push: Push,
  target: { topic: string } | { token: string },
): Message {
  const image = push.imageUrl?.startsWith('https://')
    ? push.imageUrl
    : undefined;
  return {
    ...target,
    notification: { title: push.title, body: push.body, imageUrl: image },
    data: push.data,
    android: {
      priority: push.channel === 'orders' ? 'high' : 'normal',
      notification: {
        channelId: push.channel,
        icon: 'ic_stat_notify',
        color: '#2F5F73',
        imageUrl: image,
      },
    },
  };
}

/** Firebase Cloud Messaging, with the service account from FIREBASE_SERVICE_ACCOUNT. */
export class FcmPushSender implements PushSender {
  private readonly logger = new Logger('Push');
  private readonly app: App;

  constructor(serviceAccount: string) {
    const json = serviceAccount.trim().startsWith('{')
      ? serviceAccount
      : Buffer.from(serviceAccount, 'base64').toString('utf8');
    const name = 'push';
    this.app =
      getApps().find((a) => a.name === name) ??
      initializeApp({ credential: cert(JSON.parse(json) as object) }, name);
  }

  async toTopic(topic: string, push: Push): Promise<void> {
    try {
      await getMessaging(this.app).send(fcmMessage(push, { topic }));
    } catch (e) {
      this.logger.warn(`Push to topic ${topic} failed: ${String(e)}`);
    }
  }

  async toTokens(tokens: string[], push: Push): Promise<string[]> {
    if (tokens.length === 0) return [];
    try {
      const res = await getMessaging(this.app).sendEach(
        tokens.map((token) => fcmMessage(push, { token })),
      );
      const gone: string[] = [];
      res.responses.forEach((r, i) => {
        const code = r.error?.code;
        if (
          code === 'messaging/registration-token-not-registered' ||
          code === 'messaging/invalid-registration-token'
        ) {
          gone.push(tokens[i]);
        } else if (r.error) {
          this.logger.warn(
            `Push to a phone failed: ${code ?? r.error.message}`,
          );
        }
      });
      return gone;
    } catch (e) {
      this.logger.warn(
        `Push to ${tokens.length} phone(s) failed: ${String(e)}`,
      );
      return [];
    }
  }
}

/** No Firebase key: says what would have been sent. */
export class LogPushSender implements PushSender {
  private readonly logger = new Logger('Push');

  toTopic(topic: string, push: Push): Promise<void> {
    this.logger.log(
      `(not sent: no FIREBASE_SERVICE_ACCOUNT) ${topic}: ${push.title}`,
    );
    return Promise.resolve();
  }

  toTokens(tokens: string[], push: Push): Promise<string[]> {
    this.logger.log(
      `(not sent: no FIREBASE_SERVICE_ACCOUNT) ${tokens.length} phone(s): ${push.title}`,
    );
    return Promise.resolve([]);
  }
}

/** For tests: remembers every push. */
export class MemoryPushSender implements PushSender {
  readonly sent: ({ topic: string } | { tokens: string[] })[] = [];
  readonly pushes: Push[] = [];
  /** Tokens to report as no longer registered. */
  gone = new Set<string>();

  toTopic(topic: string, push: Push): Promise<void> {
    this.sent.push({ topic });
    this.pushes.push(push);
    return Promise.resolve();
  }

  toTokens(tokens: string[], push: Push): Promise<string[]> {
    if (tokens.length === 0) return Promise.resolve([]);
    this.sent.push({ tokens });
    this.pushes.push(push);
    return Promise.resolve(tokens.filter((t) => this.gone.has(t)));
  }
}
