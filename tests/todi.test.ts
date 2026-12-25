import { describe, expect, it } from "vitest";
import { checkTodi, todiReady, type TodiAnswers } from "@/lib/tools/todi";
import { RETIRED_QUIZZES, RETIRED_TOOLS, TOOLS, relatedTools, toolFor } from "@/config/tools";
import { getQuizzes } from "@/lib/quizzes";

const base: TodiAnswers = { place: "il", title: "alone", existing: "none", who: "one-adult", spouseLeftOut: false, mortgage: false, otherProbateAssets: false };

describe("Illinois TODI checker", () => {
  it("needs the four main answers", () => {
    expect(todiReady({ ...base, who: "" })).toBe(false);
    expect(todiReady(base)).toBe(true);
  });
  it("says a TODI could fit for Illinois property in one name", () => {
    expect(checkTodi(base).verdict).toBe("could-fit");
  });
  it("flags an unrecorded instrument as urgent", () => {
    const r = checkTodi({ ...base, existing: "signed-not-recorded" });
    expect(r.verdict).toBe("fix-now");
    expect(r.urgent).toBe(true);
  });
  it("sends trusts, land trusts and other states elsewhere", () => {
    expect(checkTodi({ ...base, title: "trust" }).verdict).toBe("covered");
    expect(checkTodi({ ...base, title: "land-trust" }).verdict).toBe("wrong-tool");
    expect(checkTodi({ ...base, place: "other" }).verdict).toBe("wrong-tool");
  });
  it("explains joint ownership covers the first death", () => {
    expect(checkTodi({ ...base, title: "joint-spouse" }).verdict).toBe("later-death");
  });
  it("raises a flag for each risk ticked", () => {
    const r = checkTodi({ ...base, who: "minor", spouseLeftOut: true, mortgage: true, otherProbateAssets: true, place: "both" });
    expect(r.flags).toHaveLength(5);
  });
  it("never tells the visitor what to sign", () => {
    const all = (["could-fit", "trust", "land-trust"] as const).map((t) => checkTodi({ ...base, title: t === "could-fit" ? "alone" : t }));
    for (const r of all) expect(`${r.headline} ${r.summary}`).not.toMatch(/\byou should sign\b|\bwe recommend\b/i);
  });
});

describe("tools audit", () => {
  it("retired tools and quizzes are gone from the lists", () => {
    for (const [slug] of RETIRED_TOOLS) expect(TOOLS.some((t) => t.slug === slug)).toBe(false);
    for (const [slug] of RETIRED_QUIZZES) expect(getQuizzes().some((q) => q.slug === slug)).toBe(false);
  });
  it("retired tools point at tools that exist", () => {
    for (const [, to] of RETIRED_TOOLS) expect(TOOLS.some((t) => to.split("#")[0] === `/tools/${t.slug}`)).toBe(true);
  });
  it("suggests tools from the same group first", () => {
    const r = relatedTools("small-estate-checker", 2);
    expect(r.every((t) => t.group === "after-death")).toBe(true);
  });
  it("matches TODI articles but not custodian ones", () => {
    expect(toolFor("/learn/illinois/illinois-transfer-on-death-instrument")?.slug).toBe("illinois-todi-checker");
    expect(toolFor("/learn/guardianship/custodian-accounts")?.slug).not.toBe("illinois-todi-checker");
  });
});
