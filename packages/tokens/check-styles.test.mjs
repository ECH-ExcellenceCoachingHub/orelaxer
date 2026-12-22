import { test } from "node:test";
import assert from "node:assert/strict";
import { findViolations } from "./check-styles.mjs";

const hits = (text, kind) => findViolations(text, kind).map((v) => v.match);

test("flags colours and font sizes in components", () => {
  assert.deepEqual(hits(`<div className="bg-[#fffdf9] text-[0.875rem]" />`, "web"), ["#fffdf9", "text-[0.875rem"]);
  assert.equal(hits(`<p className="shadow-[0_2px_4px_rgb(22_40_47/0.5)]" />`, "web").length, 1);
  assert.deepEqual(hits(`<p className="text-sm" />`, "web"), ["text-sm"]);
  assert.equal(hits(`<p style={{ fontSize: 14 }} />`, "web").length, 1);
});

test("accepts token utilities and anchors", () => {
  assert.deepEqual(hits(`<a href="#main" className="bg-action text-body text-fg-muted" />`, "web"), []);
  assert.deepEqual(hits(`<p className="text-shadow-ink-sm text-label" />`, "web"), []);
});

test("flags literal CSS but accepts token variables and color-mix over them", () => {
  assert.equal(hits(`.a { color: #8a3b2e; font-size: 13px; }`, "css").length, 2);
  assert.deepEqual(hits(`.a { color: var(--orx-error); font-size: var(--orx-type-caption-size); }`, "css"), []);
  assert.deepEqual(hits(`.a { background: color-mix(in srgb, var(--color-ink) 60%, transparent); }`, "css"), []);
});

test("honours documented exceptions", () => {
  assert.deepEqual(hits(`.a { font-size: 13px; } /* orx-allow: reason */`, "css"), []);
  assert.deepEqual(
    hits(`/* orx-allow-start: reason */\n.a { font-size: clamp(2rem, 5vw, 4rem); }\n/* orx-allow-end */\n.b { font-size: 2rem; }`, "css"),
    ["font-size: 2"],
  );
});

test("flags Dart colour and size literals", () => {
  assert.equal(hits(`final c = Color(0xFF2F5F73);`, "dart").length, 1);
  assert.equal(hits(`color: Colors.red,`, "dart").length, 1);
  assert.equal(hits(`TextStyle(fontSize: 14)`, "dart").length, 1);
  assert.deepEqual(hits(`color: Colors.transparent, style: theme.textTheme.bodyMedium`, "dart"), []);
});
