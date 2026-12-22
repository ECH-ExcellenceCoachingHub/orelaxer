#!/usr/bin/env node
/**
 * Fails when a screen or component hard-codes a colour or a font size.
 * Colours and type come from the generated tokens (packages/tokens) only.
 *
 *   npm run check:styles   (repo root)
 *
 * Escape hatches, for a documented reason only:
 *   - a line containing `orx-allow` is skipped;
 *   - CSS between `orx-allow-start` and `orx-allow-end` comments is skipped.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(import.meta.url), "..", "..", "..");

const HEX = /(?<![\w&/%-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/;
const COLOR_FN = /(?<![A-Za-z])(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(\s*[\d.]/;

/** Rules per file type: [regex, message]. */
export const RULES = {
  web: [
    [HEX, "hex colour: use a token utility (bg-action, text-fg) or var(--orx-*)"],
    [COLOR_FN, "literal colour function: use a token, or color-mix() with var(--orx-*)"],
    [/\btext-\[(?:[\d.]+(?:px|rem|em|%)?|clamp\(|calc\()/, "arbitrary font size: use a type token (text-body, text-caption...)"],
    [/(?<![\w-])text-(?:xs|sm|base|lg|[2-9]?xl)\b/, "Tailwind default font size: use a type token"],
    [/\bfontSize\s*:\s*["'\d]/, "inline fontSize: use a type token class"],
  ],
  css: [
    [HEX, "hex colour: use var(--orx-*)"],
    [COLOR_FN, "literal colour function: use var(--orx-*) or color-mix() with it"],
    [/font-size\s*:\s*(?:[\d.]+|clamp\(\s*[\d.])/, "literal font-size: use var(--orx-type-*-size)"],
  ],
  dart: [
    [/\bColor\(\s*0x/, "Color literal: use Theme.of(context).colorScheme or OrxStatusColors"],
    [/\bColor\.fromA?RGBO?\(/, "Color literal: use the theme"],
    [/\bColors\.(?!transparent\b)\w+/, "Material Colors constant: use the theme"],
    [/\bfontSize\s*:\s*[\d.]/, "literal fontSize: use Theme.of(context).textTheme"],
  ],
};

/** Return violations for one file's text. Exported for tests. */
export function findViolations(text, kind) {
  const rules = RULES[kind];
  const out = [];
  let allowBlock = false;
  text.split(/\r?\n/).forEach((line, i) => {
    if (/orx-allow-start/.test(line)) allowBlock = true;
    const skip = allowBlock || /orx-allow(?!-)/.test(line);
    if (/orx-allow-end/.test(line)) allowBlock = false;
    if (skip) return;
    // Ignore comments so documentation can mention examples.
    const code = kind === "dart" ? line.replace(/\/\/.*$/, "") : line.replace(/\/\*.*?\*\//g, "").replace(/^\s*(\*|\/\/).*$/, "");
    for (const [re, msg] of rules) {
      const m = re.exec(code);
      if (m) out.push({ line: i + 1, match: m[0], msg });
    }
  });
  return out;
}

const DART = { ".dart": "dart" };
const TARGETS = [
  { dir: "web/src", exts: { ".tsx": "web", ".ts": "web", ".css": "css" }, skip: ["web/src/design-tokens"] },
  { dir: "packages/orx_ui/lib", exts: DART, skip: ["packages/orx_ui/lib/src/generated"] },
  { dir: "packages/orx_ui/test", exts: DART, skip: [] },
  { dir: "customer_app/lib", exts: DART, skip: [] },
  { dir: "customer_app/test", exts: DART, skip: [] },
  { dir: "driver_app/lib", exts: DART, skip: [] },
  { dir: "driver_app/test", exts: DART, skip: [] },
];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  let count = 0;
  for (const t of TARGETS) {
    const base = join(root, t.dir);
    if (!existsSync(base)) continue;
    for (const file of walk(base)) {
      const rel = relative(root, file).replace(/\\/g, "/");
      const kind = t.exts[extname(file)];
      if (!kind || t.skip.some((s) => rel.startsWith(s))) continue;
      for (const v of findViolations(readFileSync(file, "utf8"), kind)) {
        count++;
        console.error(`${rel}:${v.line}  ${v.match}  ${v.msg}`);
      }
    }
  }
  if (count) {
    console.error(`\n${count} hard-coded style value(s). Colours and font sizes must come from the tokens.`);
    process.exit(1);
  }
  console.log("No hard-coded colours or font sizes.");
}
