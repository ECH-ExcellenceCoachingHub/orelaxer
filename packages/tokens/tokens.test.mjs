// node --test packages/tokens/*.test.mjs   (or `npm run test:tokens` at the repo root)
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generate, loadModel, parseColor } from "./build.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const read = (p) => JSON.parse(readFileSync(join(here, p), "utf8"));
const source = read("src/orelaxer-tokens.json");
const statuses = read("src/statuses.json");

test("committed outputs match the sources (run `npm run tokens` if this fails)", () => {
  for (const [file, content] of Object.entries(generate())) {
    assert.equal(readFileSync(file, "utf8").replace(/\r\n/g, "\n"), content, file);
  }
});

test("keeps every colour from the design handoff", { skip: !existsSync(join(root, "design/handoff/12-developer-handoff/orelaxer-tokens.json")) && "design/handoff not present" }, () => {
  const handoff = JSON.parse(readFileSync(join(root, "design/handoff/12-developer-handoff/orelaxer-tokens.json"), "utf8"));
  assert.deepEqual(source.color, handoff.color);
});

test("resolves colour references and keeps the JSON radius values", () => {
  const m = loadModel(source, statuses);
  const c = Object.fromEntries(m.colors.map((x) => [x.name, x.value]));
  assert.equal(c.action, "#2F5F73");
  assert.equal(c.info, c["kivu-blue"]);
  assert.deepEqual(m.radius.map((r) => r.px), [6, 8, 12, 999]);
});

test("carries desktop sizes for editorial and title styles", () => {
  const s = Object.fromEntries(loadModel(source, statuses).styles.map((x) => [x.name, x]));
  assert.equal(s.display.sizeDesktop, 64);
  assert.equal(s.headline.sizeDesktop, 40);
  assert.equal(s.title.sizeDesktop, 24);
  assert.equal(s.body.sizeDesktop, null);
});

test("parses colours for Dart", () => {
  assert.deepEqual(parseColor("#16282F"), { r: 22, g: 40, b: 47, a: 1 });
  assert.deepEqual(parseColor("rgba(22,40,47,0.55)"), { r: 22, g: 40, b: 47, a: 0.55 });
  assert.throws(() => parseColor("tomato"));
});

test("rejects unknown tones and duplicate status ids", () => {
  const badTone = structuredClone(statuses);
  badTone.kinds.order.values[0].tone = "purple";
  assert.throws(() => loadModel(source, badTone), /Unknown tone/);
  const dup = structuredClone(statuses);
  dup.kinds.payment.values.push(dup.kinds.payment.values[0]);
  assert.throws(() => loadModel(source, dup), /Duplicate status/);
});

test("order, payment, delivery and booking are separate vocabularies", () => {
  const ids = (k) => statuses.kinds[k].values.map((v) => v.id);
  for (const k of ["order", "payment", "delivery", "booking"]) assert.ok(statuses.kinds[k], k);
  assert.ok(!ids("order").includes("paid"));
  assert.ok(!ids("delivery").includes("paid"));
  assert.ok(!ids("payment").includes("delivered"));
  for (const k of Object.keys(statuses.kinds)) for (const v of statuses.kinds[k].values) assert.ok(v.label && v.icon);
});
