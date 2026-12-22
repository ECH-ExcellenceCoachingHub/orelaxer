/* In-memory stand-in for the few Prisma calls the auth services make, so
   their security rules can be unit-tested without a database. The e2e suite
   (test/auth.e2e-spec.ts) covers the same flow against real PostgreSQL. */
import { randomUUID } from 'node:crypto';

type Otp = {
  id: string;
  phone: string;
  codeHash: string;
  attempts: number;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
};
type Refresh = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  rotatedAt: Date | null;
  createdAt: Date;
  userAgent?: string | null;
};
type Where = Record<string, unknown>;

function matches(row: Record<string, unknown>, where: Where): boolean {
  return Object.entries(where).every(([k, cond]) => {
    const v = row[k];
    if (cond !== null && typeof cond === 'object' && !(cond instanceof Date)) {
      const c = cond as { gt?: Date; lt?: number };
      if (c.gt !== undefined && !((v as Date) > c.gt)) return false;
      if (c.lt !== undefined && !((v as number) < c.lt)) return false;
      return true;
    }
    return v === cond;
  });
}

function apply<T extends Record<string, unknown>>(row: T, data: Where): void {
  for (const [k, v] of Object.entries(data)) {
    if (v !== null && typeof v === 'object' && 'increment' in v) {
      (row as Record<string, unknown>)[k] =
        (row[k] as number) + (v as { increment: number }).increment;
    } else {
      (row as Record<string, unknown>)[k] = v;
    }
  }
}

export class FakePrisma {
  otps: Otp[] = [];
  refreshTokens: Refresh[] = [];
  users = new Map<string, { id: string; role: 'customer' }>();

  otpChallenge = {
    findFirst: ({ where }: { where: Where }) =>
      Promise.resolve(
        [...this.otps]
          .filter((r) => matches(r, where))
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0] ??
          null,
      ),
    create: ({
      data,
    }: {
      data: Omit<Otp, 'id' | 'attempts' | 'consumedAt' | 'createdAt'>;
    }) => {
      const row: Otp = {
        id: randomUUID(),
        attempts: 0,
        consumedAt: null,
        createdAt: new Date(),
        ...data,
      };
      this.otps.push(row);
      return Promise.resolve(row);
    },
    updateMany: ({ where, data }: { where: Where; data: Where }) => {
      const rows = this.otps.filter((r) => matches(r, where));
      rows.forEach((r) => apply(r, data));
      return Promise.resolve({ count: rows.length });
    },
  };

  refreshToken = {
    create: ({
      data,
    }: {
      data: Omit<Refresh, 'id' | 'revokedAt' | 'rotatedAt' | 'createdAt'>;
    }) => {
      const row: Refresh = {
        id: randomUUID(),
        revokedAt: null,
        rotatedAt: null,
        createdAt: new Date(),
        ...data,
      };
      this.refreshTokens.push(row);
      return Promise.resolve(row);
    },
    findUnique: ({ where }: { where: { tokenHash: string } }) => {
      const row = this.refreshTokens.find(
        (r) => r.tokenHash === where.tokenHash,
      );
      return Promise.resolve(
        row
          ? {
              ...row,
              user: this.users.get(row.userId) ?? {
                id: row.userId,
                role: 'customer',
              },
            }
          : null,
      );
    },
    updateMany: ({ where, data }: { where: Where; data: Where }) => {
      const rows = this.refreshTokens.filter((r) => matches(r, where));
      rows.forEach((r) => apply(r, data));
      return Promise.resolve({ count: rows.length });
    },
  };

  $transaction = (ops: Promise<unknown>[]) => Promise.all(ops);
}
