import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Banner } from "@/components/orx/Banner";
import { Price } from "@/components/orx/Price";
import { StatusChip } from "@/components/orx/StatusChip";
import { DeliveryTimeline } from "@/components/orx/DeliveryTimeline";
import { DataTable } from "@/components/orx/DataTable";

const html = (el: React.ReactElement) => renderToStaticMarkup(el);

describe("StatusChip", () => {
  it("shows a word and an icon, not colour alone", () => {
    const out = html(<StatusChip kind="payment" status="paid" />);
    expect(out).toContain("Paid");
    expect(out).toContain("<svg");
    expect(out).toContain('data-status-kind="payment"');
  });

  it("uses tone tokens, never literal colours", () => {
    const out = html(<StatusChip kind="delivery" status="failed_attempt" />);
    expect(out).toContain("bg-error-tint");
    expect(out).not.toMatch(/#[0-9a-f]{6}/i);
  });

  it("prefixes screen-reader text with the field name", () => {
    expect(html(<StatusChip kind="order" status="packed" kindLabel="Order" />)).toContain('<span class="sr-only">Order: </span>');
  });

  it("accepts a translated label", () => {
    expect(html(<StatusChip kind="payment" status="paid" label="Byishyuwe" />)).toContain("Byishyuwe");
  });
});

describe("Price", () => {
  it("formats RWF with tabular figures and the price token", () => {
    const out = html(<Price amount={12500} />);
    expect(out).toContain("RWF 12,500");
    expect(out).toContain("text-price");
    expect(out).toContain("tabular-nums");
  });

  it("only strikes through a higher previous price", () => {
    expect(html(<Price amount={1200} was={1400} />)).toContain("<s ");
    expect(html(<Price amount={1200} was={1000} />)).not.toContain("<s ");
  });
});

describe("Banner", () => {
  it("announces errors immediately and other tones politely", () => {
    expect(html(<Banner tone="error" title="Payment failed" />)).toContain('role="alert"');
    expect(html(<Banner tone="info" title="Note" />)).toContain('role="status"');
  });
});

describe("DeliveryTimeline", () => {
  it("marks the current step and describes state in words", () => {
    const out = html(
      <DeliveryTimeline
        label="Delivery"
        steps={[
          { label: "Packed", state: "done" },
          { label: "On the way", state: "current" },
        ]}
      />,
    );
    expect(out).toContain('aria-current="step"');
    expect(out).toContain("(in progress)");
    expect(out).toContain("(done)");
  });
});

describe("DataTable", () => {
  it("renders a caption and an empty message", () => {
    const out = html(<DataTable caption="Orders" columns={[{ key: "a", header: "A", render: () => "x" }]} rows={[]} rowKey={() => "k"} empty="No orders yet" />);
    expect(out).toContain("<caption");
    expect(out).toContain("No orders yet");
  });
});
