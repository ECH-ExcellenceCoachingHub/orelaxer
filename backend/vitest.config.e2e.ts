import { defineConfig } from 'vitest/config';

// End-to-end tests against TEST_DATABASE_URL (see test/e2e-env.ts).
export default defineConfig({
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    setupFiles: ['test/e2e-env.ts'],
    fileParallelism: false,
  },
});
