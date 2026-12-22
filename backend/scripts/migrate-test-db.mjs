// Applies migrations to TEST_DATABASE_URL before the e2e tests. No-op without it.
import 'dotenv/config';
import { execSync } from 'node:child_process';

const url = process.env.TEST_DATABASE_URL;
if (!url) {
  console.log('TEST_DATABASE_URL not set: e2e tests will be skipped.');
  process.exit(0);
}
execSync('npx prisma migrate deploy', {
  stdio: 'inherit',
  env: { ...process.env, DATABASE_URL: url },
});
