import { describe, expect, it } from "vitest";
import { findViolations } from "../scripts/check-hardcoded-styles.mjs";

const hits = (text: string, kind: "web" | "css" | "dart") => findViolations(text, kind).map((v: { match: string }) => v.match);

describe("hard-coded style checker", () => {
  it("flags colours and font sizes in components", () => {
    expect(hits(`<div className="bg-[#fffdf9] text-[0.875rem]" />`, "web")).toEqual(["#fffdf9", "text-[0.875rem"]);
    expect(hits(`<p className="shadow-[0_2px_4px_rgb(22_40_47/0.5)]" />`, "web")).toHaveLength(1);
    expect(hits(`<p className="text-sm" />`, "web")).toEqual(["text-sm"]);
    expect(hits(`<p style={{ fontSize: 14 }} />`, "web")).toHaveLength(1);
  });

  it("accepts token utilities and anchors", () => {
    expect(hits(`<a href="#main" className="bg-action text-body text-fg-muted" />`, "web")).toEqual([]);
    expect(hits(`<p className="text-shadow-ink-sm text-label" />`, "web")).toEqual([]);
  });

  it("flags literal CSS but accepts token variables and color-mix over them", () => {
    expect(hits(`.a { color: #8a3b2e; font-size: 13px; }`, "css")).toHaveLength(2);
    expect(hits(`.a { color: var(--orx-error); font-size: var(--orx-type-caption-size); }`, "css")).toEqual([]);
    expect(hits(`.a { background: color-mix(in srgb, var(--color-ink) 60%, transparent); }`, "css")).toEqual([]);
  });

  it("honours documented exceptions", () => {
    expect(hits(`.a { font-size: 13px; } /* orx-allow: reason */`, "css")).toEqual([]);
    expect(hits(`/* orx-allow-start: reason */\n.a { font-size: clamp(2rem, 5vw, 4rem); }\n/* orx-allow-end */\n.b { font-size: 2rem; }`, "css")).toEqual([
      "font-size: 2",
    ]);
  });

  it("flags Dart colour and size literals", () => {
    expect(hits(`final c = Color(0xFF2F5F73);`, "dart")).toHaveLength(1);
    expect(hits(`color: Colors.red,`, "dart")).toHaveLength(1);
    expect(hits(`TextStyle(fontSize: 14)`, "dart")).toHaveLength(1);
    expect(hits(`color: Colors.transparent, style: theme.textTheme.bodyMedium`, "dart")).toEqual([]);
  });
});
