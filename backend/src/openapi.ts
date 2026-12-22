/**
 * Writes the API description to openapi.json without starting a server or
 * touching the database. Web and Flutter API clients are generated from it.
 *   npm run openapi
 */
import { NestFactory } from '@nestjs/core';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Placeholder config: nothing connects, these only satisfy validation.
const placeholders: Record<string, string> = {
  NODE_ENV: 'development',
  DATABASE_URL: 'postgresql://openapi:openapi@localhost:5432/openapi',
  JWT_ACCESS_SECRET: 'openapi-export-placeholder-secret-0000000000',
  OTP_PEPPER: 'openapi-export-placeholder-pepper-0000000000',
};
for (const [k, v] of Object.entries(placeholders)) process.env[k] = v;

// Imported after the environment is set: config is validated on import.
const { AppModule } = await import('./app.module.js');
const { buildOpenApi, configureApp } = await import('./setup.js');

const app = await NestFactory.create(AppModule, { logger: ['error'] });
configureApp(app);
await app.init();

const out = join(import.meta.dirname, '..', 'openapi.json');
writeFileSync(out, JSON.stringify(buildOpenApi(app), null, 2) + '\n');
await app.close();
console.log(`Wrote ${out}`);
