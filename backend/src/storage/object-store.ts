import {
  DeleteObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { AppConfig } from '../config/app-config.service.js';

export const OBJECT_STORE = Symbol('OBJECT_STORE');

/**
 * Where uploaded files live, and the public address they are served from.
 * Null when file storage isn't configured (uploads then answer 503).
 */
export interface ObjectStore {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  delete(key: string): Promise<void>;
  /** https URL customers load the file from. */
  publicUrl(key: string): string;
  /** The key of a URL this store handed out; null for any other URL. */
  keyOf(url: string): string | null;
  /** Why uploads would fail (bucket missing, keys refused), or null when ready. */
  problem?(): Promise<string | null>;
  /**
   * A short-lived address the admin's browser PUTs one file to, for files too
   * big to pass through the website (videos). The browser must send exactly
   * this Content-Type. The bucket needs a CORS rule allowing PUT from the site.
   */
  uploadUrl(
    key: string,
    contentType: string,
    expiresInSeconds: number,
  ): Promise<string>;
  /** The stored file's size in bytes, or null when there is no such file. */
  size(key: string): Promise<number | null>;
}

/** Strips a trailing slash so keys join with exactly one. */
const base = (url: string) => url.replace(/\/+$/, '');

abstract class PrefixStore implements ObjectStore {
  constructor(protected readonly baseUrl: string) {}
  abstract put(key: string, body: Buffer, contentType: string): Promise<void>;
  abstract delete(key: string): Promise<void>;
  abstract uploadUrl(
    key: string,
    contentType: string,
    expiresInSeconds: number,
  ): Promise<string>;
  abstract size(key: string): Promise<number | null>;

  publicUrl(key: string): string {
    return `${this.baseUrl}/${key}`;
  }

  keyOf(url: string): string | null {
    return url.startsWith(`${this.baseUrl}/`)
      ? url.slice(this.baseUrl.length + 1)
      : null;
  }
}

/** S3, served through CloudFront when CLOUDFRONT_URL is set. */
export class S3ObjectStore extends PrefixStore {
  private readonly s3: S3Client;
  private readonly bucket: string;

  constructor(config: AppConfig) {
    const bucket = config.get('S3_BUCKET_NAME')!;
    const region = config.get('AWS_REGION')!;
    super(
      base(
        config.get('CLOUDFRONT_URL') ??
          config.get('S3_BUCKET_URL') ??
          `https://${bucket}.s3.${region}.amazonaws.com`,
      ),
    );
    this.bucket = bucket;
    this.s3 = new S3Client({
      region,
      credentials: {
        accessKeyId: config.get('AWS_ACCESS_KEY_ID')!,
        secretAccessKey: config.get('AWS_SECRET_ACCESS_KEY')!,
      },
    });
  }

  async put(key: string, body: Buffer, contentType: string): Promise<void> {
    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        // Every upload gets a new key, so the file never changes.
        CacheControl: 'public, max-age=31536000, immutable',
      }),
    );
  }

  async delete(key: string): Promise<void> {
    await this.s3.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }

  uploadUrl(
    key: string,
    contentType: string,
    expiresInSeconds: number,
  ): Promise<string> {
    return getSignedUrl(
      this.s3,
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ContentType: contentType,
      }),
      // The browser must send this exact Content-Type.
      {
        expiresIn: expiresInSeconds,
        signableHeaders: new Set(['content-type']),
      },
    );
  }

  async size(key: string): Promise<number | null> {
    try {
      const head = await this.s3.send(
        new HeadObjectCommand({ Bucket: this.bucket, Key: key }),
      );
      return head.ContentLength ?? 0;
    } catch (e) {
      const status = (e as { $metadata?: { httpStatusCode?: number } })
        .$metadata?.httpStatusCode;
      if (status === 404 || status === 403) return null;
      throw e;
    }
  }

  async problem(): Promise<string | null> {
    try {
      await this.s3.send(new HeadBucketCommand({ Bucket: this.bucket }));
      return null;
    } catch (e) {
      const status = (e as { $metadata?: { httpStatusCode?: number } })
        .$metadata?.httpStatusCode;
      if (status === 404) {
        return `S3 bucket "${this.bucket}" does not exist. Check S3_BUCKET_NAME (it should match the bucket in S3_BUCKET_URL).`;
      }
      if (status === 403) {
        return `The AWS keys may not use S3 bucket "${this.bucket}". Check AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and the bucket policy.`;
      }
      return `S3 bucket "${this.bucket}" could not be checked: ${String(e)}`;
    }
  }
}

/** For tests: keeps files in memory. */
export class MemoryObjectStore extends PrefixStore {
  readonly files = new Map<string, { body: Buffer; contentType: string }>();

  constructor(baseUrl = 'https://files.test') {
    super(base(baseUrl));
  }

  put(key: string, body: Buffer, contentType: string): Promise<void> {
    this.files.set(key, { body, contentType });
    return Promise.resolve();
  }

  delete(key: string): Promise<void> {
    this.files.delete(key);
    return Promise.resolve();
  }

  uploadUrl(key: string, contentType: string): Promise<string> {
    return Promise.resolve(
      `${this.baseUrl}/upload/${key}?type=${encodeURIComponent(contentType)}`,
    );
  }

  size(key: string): Promise<number | null> {
    return Promise.resolve(this.files.get(key)?.body.length ?? null);
  }
}

export const objectStoreProvider = {
  provide: OBJECT_STORE,
  inject: [AppConfig],
  useFactory: (config: AppConfig): ObjectStore | null =>
    config.get('S3_BUCKET_NAME') ? new S3ObjectStore(config) : null,
};
