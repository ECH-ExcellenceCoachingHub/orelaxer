// Lists image keys used by the site that have no licensed photo yet.
// Usage: npm run check:images   (exits 1 if any are missing)
import { readFileSync, existsSync } from "node:fs";

const credits = JSON.parse(readFileSync(new URL("../src/content/image-credits.json", import.meta.url), "utf8"));
const keys = [...readFileSync(new URL("../src/content/images.ts", import.meta.url), "utf8").matchAll(/^ {2}"([a-z0-9-]+)": \{ alt/gm)].map((m) => m[1]);
const missing = keys.filter((k) => !credits[k] || !existsSync(new URL(`../public${credits[k].file}`, import.meta.url)));

console.log(`${keys.length - missing.length}/${keys.length} photos present.`);
if (missing.length) {
  console.log("Showing placeholder for:\n  " + missing.join("\n  "));
  process.exit(1);
}
