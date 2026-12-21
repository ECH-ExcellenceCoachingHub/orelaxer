import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@orelaxer\/tokens\//, replacement: `${at("./packages/tokens/dist")}/` },
      { find: /^@\//, replacement: `${at("./src")}/` },
    ],
  },
  test: { include: ["tests/**/*.test.{ts,tsx}"], environment: "node" },
});
