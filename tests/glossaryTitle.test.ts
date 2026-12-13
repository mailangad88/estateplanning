import { describe, expect, it } from "vitest";
import { cityTitle, glossaryQuestion, glossaryTitle, TITLE_FIT } from "@/lib/seo";
import { getGlossary } from "@/lib/library";

describe("glossary titles ask the question people search", () => {
  it("uses the right article", () => {
    expect(glossaryQuestion("Living trust")).toBe("What is a living trust?");
    expect(glossaryQuestion("Executor")).toBe("What is an executor?");
    expect(glossaryQuestion("Probate")).toBe("What is probate?");
    expect(glossaryQuestion("Digital assets")).toBe("What are digital assets?");
    expect(glossaryQuestion("Slayer rule")).toBe("What is the slayer rule?");
    expect(glossaryQuestion("HIPAA authorization")).toBe("What is a HIPAA authorization?");
    expect(glossaryQuestion("Irrevocable life insurance trust (ILIT)")).toBe("What is an irrevocable life insurance trust (ILIT)?");
    expect(glossaryQuestion("UTMA account")).toBe("What is a UTMA account?");
  });
  it("fits every glossary title in a search result", () => {
    for (const g of getGlossary()) {
      const t = glossaryTitle(g.term);
      expect(t.startsWith("What "), t).toBe(true);
      expect(t.length, t).toBeLessThanOrEqual(Math.max(TITLE_FIT, glossaryQuestion(g.term).length));
    }
  });
  it("city titles name the attorney search", () => {
    expect(cityTitle("St. Charles", "IL")).toBe("Find an estate planning attorney in St. Charles, IL");
  });
});

describe("glossary question edge cases", () => {
  it("handles plurals, Latin and proper nouns", () => {
    expect(glossaryQuestion("Letters of office")).toBe("What are letters of office?");
    expect(glossaryQuestion("Per stirpes")).toBe("What does per stirpes mean?");
    expect(glossaryQuestion("Heir")).toBe("What is an heir?");
    expect(glossaryQuestion("Medicaid look-back period")).toBe("What is the Medicaid look-back period?");
    expect(glossaryQuestion("Citation to recover assets")).toBe("What is a citation to recover assets?");
    expect(glossaryQuestion("Advancement")).toBe("What is an advancement?");
  });
});
