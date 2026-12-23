import { describe, expect, it } from "vitest";
import { safeNext, sessionCookies } from "@/lib/mall/cookies";
import { fill, localPhone, pageNumber, productImage } from "@/lib/mall/text";

describe("safeNext", () => {
  it("keeps same-site paths", () => {
    expect(safeNext("/checkout")).toBe("/checkout");
    expect(safeNext("/shop?q=rice&page=2")).toBe("/shop?q=rice&page=2");
  });

  it("refuses anything that could leave the site", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "", null, undefined]) {
      expect(safeNext(bad)).toBe("/shop");
    }
  });
});

describe("sessionCookies", () => {
  it("makes httpOnly cookies, the access one expiring before its token", () => {
    const [access, refresh] = sessionCookies({
      accessToken: "a",
      accessTokenExpiresIn: 900,
      refreshToken: "r",
      refreshTokenExpiresAt: "2027-01-21T00:00:00.000Z",
    });
    expect(access).toMatchObject({ name: "orx_at", httpOnly: true, sameSite: "lax", path: "/", maxAge: 870 });
    expect(refresh).toMatchObject({ name: "orx_rt", httpOnly: true });
    expect(refresh).toHaveProperty("expires", new Date("2027-01-21T00:00:00.000Z"));
  });
});

describe("Mall text helpers", () => {
  it("fills placeholders and leaves unknown ones", () => {
    expect(fill("Pay {amount} on {phone}", { amount: "RWF 1,000" })).toBe("Pay RWF 1,000 on {phone}");
  });

  it("reads ?page= defensively", () => {
    expect(pageNumber(undefined)).toBe(1);
    expect(pageNumber("3")).toBe(3);
    expect(pageNumber("-2")).toBe(1);
    expect(pageNumber("abc")).toBe(1);
    expect(pageNumber(["2", "3"])).toBe(1);
    expect(pageNumber("999999")).toBe(1000);
  });

  it("formats Rwandan numbers the local way", () => {
    expect(localPhone("+250788123456")).toBe("0788 123 456");
    expect(localPhone("+254700000000")).toBe("+254700000000");
  });

  it("only shows product photos served from /images", () => {
    expect(productImage("/images/mall/rice.webp", "Rice")).toEqual({ src: "/images/mall/rice.webp", alt: "Rice" });
    expect(productImage("https://cdn.example/rice.jpg", "Rice")).toBeUndefined();
    // Uploaded photos only count from our own photo storage (NEXT_PUBLIC_PRODUCT_IMAGE_URL).
    expect(productImage(null, "Rice")).toBeUndefined();
  });
});
