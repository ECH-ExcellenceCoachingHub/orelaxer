import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { generate, loadModel, parseColor } from "../packages/tokens/build.mjs";
import { tokens } from "@orelaxer/tokens/tokens";
import { STATUS_KINDS, statusMeta } from "@orelaxer/tokens/statuses";

const source = JSON.parse(readFileSync("packages/tokens/src/orelaxer-tokens.json", "utf8"));
const statuses = JSON.parse(readFileSync("packages/tokens/src/statuses.json", "utf8"));

describe("token generator", () => {
  it("committed outputs match the sources (run `npm run tokens` if this fails)", () => {
    const out = generate() as Record<string, string>;
    for (const [file, content] of Object.entries(out)) {
      expect(readFileSync(file, "utf8").replace(/\r\n/g, "\n"), file).toBe(content);
    }
  });

  it("resolves references to their base colour", () => {
    expect(tokens.color.action).toBe("#2F5F73");
    expect(tokens.color.bgPage).toBe("#F7F3EC");
    expect(tokens.color.info).toBe(tokens.color.kivuBlue);
  });

  it("keeps every colour from the handoff file", () => {
    const handoff = JSON.parse(readFileSync("public/orelaxer-design/12-developer-handoff/orelaxer-tokens.json", "utf8"));
    expect(source.color).toEqual(handoff.color);
  });

  it("uses the JSON radius values (buttons 6, cards 8, sheets 12)", () => {
    expect(tokens.radius).toEqual({ sm: 6, md: 8, lg: 12, full: 999 });
  });

  it("carries desktop sizes for editorial and title styles", () => {
    expect(tokens.type.display.sizeDesktop).toBe(64);
    expect(tokens.type.headline.sizeDesktop).toBe(40);
    expect(tokens.type.title.sizeDesktop).toBe(24);
    expect(tokens.type.body.sizeDesktop).toBeNull();
  });

  it("parses colours for Dart", () => {
    expect(parseColor("#16282F")).toEqual({ r: 22, g: 40, b: 47, a: 1 });
    expect(parseColor("rgba(22,40,47,0.55)")).toEqual({ r: 22, g: 40, b: 47, a: 0.55 });
    expect(() => parseColor("tomato")).toThrow();
  });

  it("rejects a status with an unknown tone", () => {
    const bad = structuredClone(statuses);
    bad.kinds.order.values[0].tone = "purple";
    expect(() => loadModel(source, bad)).toThrow(/Unknown tone/);
  });

  it("rejects duplicate status ids", () => {
    const bad = structuredClone(statuses);
    bad.kinds.payment.values.push(bad.kinds.payment.values[0]);
    expect(() => loadModel(source, bad)).toThrow(/Duplicate status/);
  });
});

describe("statuses", () => {
  it("keeps order, payment, delivery and booking as separate vocabularies", () => {
    expect(Object.keys(STATUS_KINDS)).toEqual(expect.arrayContaining(["order", "payment", "delivery", "booking"]));
    // "paid" is a payment status only; an order is never "paid".
    expect(STATUS_KINDS.order.map((s) => s.id)).not.toContain("paid");
    expect(STATUS_KINDS.delivery.map((s) => s.id)).not.toContain("paid");
    expect(STATUS_KINDS.payment.map((s) => s.id)).not.toContain("delivered");
  });

  it("gives every status an icon and a label, not only a colour", () => {
    for (const list of Object.values(STATUS_KINDS)) {
      for (const s of list) {
        expect(s.label.length).toBeGreaterThan(0);
        expect(s.icon).toBeTruthy();
      }
    }
  });

  it("throws on an unknown status rather than rendering a blank chip", () => {
    expect(statusMeta("payment", "paid").tone).toBe("success");
    expect(() => statusMeta("payment", "teleported" as never)).toThrow(/Unknown payment status/);
  });
});
