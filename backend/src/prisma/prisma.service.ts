import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import { AppConfig } from '../config/app-config.service.js';

/**
 * The single database client. It connects lazily on the first query, so the
 * app (and the OpenAPI export) can start without a reachable database.
 *
 * Waits are generous because a hosted database (Neon) sleeps when idle and
 * takes a few seconds to wake; Prisma's 2 s default turned that into 500s.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(config: AppConfig) {
    super({
      adapter: new PrismaPg({
        connectionString: config.get('DATABASE_URL'),
        connectionTimeoutMillis: 15_000,
      }),
      transactionOptions: { maxWait: 15_000, timeout: 20_000 },
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
