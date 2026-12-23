import { describe, expect, it } from "vitest";
import { SLUG, slugify } from "@/lib/mall/text";

describe("slugify", () => {
  it("makes a web address the API accepts", () => {
    for (const name of ["Sweet bananas", "Rice (5 kg)", "Fruit & veg", "Crème fraîche", "  Eggs -- tray of 30  "]) {
      expect(slugify(name)).toMatch(SLUG);
    }
  });

  it("keeps it readable", () => {
    expect(slugify("Sweet bananas")).toBe("sweet-bananas");
    expect(slugify("Rice (5 kg)")).toBe("rice-5-kg");
    expect(slugify("Fruit & veg")).toBe("fruit-and-veg");
    expect(slugify("Crème fraîche")).toBe("creme-fraiche");
  });

  it("gives nothing for a name with no letters or digits", () => {
    expect(slugify("!!!")).toBe("");
  });
});
