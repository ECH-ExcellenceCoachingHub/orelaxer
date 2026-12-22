import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@\//, replacement: `${at("./src")}/` },
    ],
  },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    environment: "node",
    // Vitest 5 caches transformed modules on disk by default; stale entries made the first
    // run after a file change fail with "Cannot read properties of undefined (reading 'config')".
    fsModuleCache: false,
  },
});
