import { describe, expect, it } from "vitest";
import { metaDescription, pageTitle, TITLE_FIT } from "@/lib/seo";
import { firm } from "@/config/firm";

describe("pageTitle", () => {
  it("keeps the brand suffix when the whole title fits", () => {
    expect(pageTitle("Wills")).toBe("Wills");
  });
  it("drops the brand suffix when it would push the title past the fit", () => {
    const long = "x".repeat(TITLE_FIT - firm.brandName.length);
    expect(pageTitle(long)).toEqual({ absolute: long });
  });
});

describe("metaDescription", () => {
  it("leaves a short description alone", () => {
    expect(metaDescription("A short one.")).toBe("A short one.");
  });
  it("cuts at the last full sentence that fits", () => {
    const first = "First sentence that is long enough to count as a real description of the page.";
    const out = metaDescription(`${first} ${"Second sentence goes on and on ".repeat(5)}.`);
    expect(out).toBe(first);
  });
  it("falls back to a word boundary with an ellipsis", () => {
    const out = metaDescription("word ".repeat(60));
    expect(out.length).toBeLessThanOrEqual(161);
    expect(out.endsWith("word…")).toBe(true);
  });
});
