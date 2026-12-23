import { afterEach, describe, expect, it, vi } from "vitest";

describe("productImage with photo storage", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("shows uploaded photos from our storage only", async () => {
    vi.stubEnv("NEXT_PUBLIC_PRODUCT_IMAGE_URL", "https://d1.cloudfront.net/");
    vi.resetModules();
    const { productImage } = await import("@/lib/mall/text");
    expect(productImage("https://d1.cloudfront.net/products/a/b.jpg", "Rice")).toEqual({ src: "https://d1.cloudfront.net/products/a/b.jpg", alt: "Rice" });
    expect(productImage("https://d1.cloudfront.net/other/b.jpg", "Rice")).toBeUndefined();
    expect(productImage("https://d1.cloudfront.net.evil.test/products/b.jpg", "Rice")).toBeUndefined();
    expect(productImage("/images/mall/rice.webp", "Rice")).toBeDefined();
  });
});
