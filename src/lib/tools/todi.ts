/**
 * Illinois transfer on death instrument (TODI) checker.
 *
 * Educational only. It sorts a visitor's answers into "a TODI could fit", "you may already be covered",
 * "fix this now" and "a TODI is the wrong tool here", with the reasons and the Illinois signing rules.
 * It never says what someone should sign.
 *
 * Law: Illinois Real Property Transfer on Death Instrument Act, 755 ILCS 27 (renamed and widened from
 * residential property to all real property by P.A. 102-68, effective January 1, 2022). Section 40: the
 * instrument must be recorded before the owner's death with the recorder of the county where the property
 * sits, or it is void. Section 45: signed by the owner, attested by two credible witnesses and acknowledged
 * before a notary. An agent under a power of attorney cannot make or revoke one. Checked 2026-12-24.
 */

export type TodiPlace = "il" | "other" | "both";
export type TodiTitle = "alone" | "joint-spouse" | "joint-other" | "trust" | "land-trust" | "unsure";
export type TodiExisting = "none" | "signed-not-recorded" | "recorded" | "unsure";
export type TodiWho = "one-adult" | "several-adults" | "minor" | "disability" | "trust";

export interface TodiAnswers {
  place: TodiPlace | "";
  title: TodiTitle | "";
  existing: TodiExisting | "";
  who: TodiWho | "";
  /** Married and leaving the property to someone other than the spouse. */
  spouseLeftOut: boolean;
  mortgage: boolean;
  /** Other assets in the owner's name alone with no beneficiary, which a TODI does not reach. */
  otherProbateAssets: boolean;
}

export type TodiVerdict = "could-fit" | "covered" | "check" | "fix-now" | "wrong-tool" | "later-death";

export interface TodiResult {
  verdict: TodiVerdict;
  headline: string;
  summary: string;
  /** Things to raise with an attorney, most important first. */
  flags: string[];
  /** True when the answers point to a situation that is worth a call soon. */
  urgent: boolean;
}

export const TODI_REQUIREMENTS: string[] = [
  "It is signed by the owner, who needs the same mental capacity as for signing a will.",
  "Two credible witnesses sign it, and the signatures are notarized. A beneficiary should not be a witness.",
  "It describes the property like a deed and says the transfer happens at the owner's death.",
  "It is recorded with the recorder of deeds in the county where the property sits before the owner dies. If it is not recorded in time, it does not work.",
];

export const TODI_FACTS: string[] = [
  "You keep full ownership while you are alive. You can sell, refinance or change your mind, and the beneficiary has no rights until your death.",
  "A later will does not cancel a recorded TODI. You change it by recording a new instrument or a revocation.",
  "An agent under a power of attorney cannot make or cancel a TODI for you, so it has to be done while you can sign yourself.",
  "Since January 1, 2022 it can cover any Illinois real estate, not only a home.",
];

export function todiReady(a: TodiAnswers): boolean {
  return !!a.place && !!a.title && !!a.existing && !!a.who;
}

export function checkTodi(a: TodiAnswers): TodiResult {
  const flags: string[] = [];

  if (a.who === "minor") flags.push("A child under 18 cannot manage or sell real estate. If the home went to a minor directly, a court could need to appoint someone to manage it. Many parents name a trust for the children instead.");
  if (a.who === "disability") flags.push("Inheriting a house outright can affect SSI or Medicaid for someone who receives disability benefits. A special needs trust is the usual way to avoid that.");
  if (a.who === "several-adults") flags.push("Several beneficiaries would own the property together. If one wants to sell and another wants to live there, it can end up in a dispute. Decide now what should happen.");
  if (a.who === "trust") flags.push("Illinois lets a TODI name the trustee of a trust as beneficiary, even a trust you can still change. Check the trust is signed and names the right trustee.");
  if (a.spouseLeftOut) flags.push("A surviving spouse in Illinois may be able to give up what a TODI leaves them and claim a statutory share instead. Leaving the property to someone else needs care.");
  if (a.mortgage) flags.push("A TODI does not pay off the mortgage. The beneficiary takes the property with the loan still on it.");
  if (a.otherProbateAssets) flags.push("A TODI covers only the real estate. Accounts in your name alone with no beneficiary can still send the estate to probate if they total more than $150,000. A living trust or beneficiary forms can cover those.");
  if (a.place === "both") flags.push("Property in another state is governed by that state's law. It may need its own transfer on death deed, or a trust, to stay out of probate there.");
  if (a.title === "unsure") flags.push("Check how the deed is titled first. The answer changes depending on whether it is in your name alone, held jointly or in a trust. The county recorder or your closing papers will show it.");

  const base = { flags, urgent: false };

  if (a.title === "trust") {
    return {
      ...base,
      verdict: "covered",
      headline: "Your living trust may already do this job",
      summary: "If the deed is in the trust's name, the property usually passes to the people the trust names without probate, and a TODI is not needed. It is worth checking that the deed was actually transferred into the trust: an unfunded trust is a common gap.",
    };
  }
  if (a.title === "land-trust") {
    return {
      ...base,
      verdict: "wrong-tool",
      headline: "A TODI is the wrong tool for an Illinois land trust",
      summary: "With a land trust, the trustee holds the deed and you hold a beneficial interest, which Illinois treats as personal property. The land trust agreement usually lets you name who takes over that interest at your death. Check that designation with the trust company.",
    };
  }
  if (a.place === "other") {
    return {
      ...base,
      verdict: "wrong-tool",
      headline: "An Illinois TODI only covers Illinois property",
      summary: "Property in another state follows that state's rules. Many states have their own transfer on death deed, and some do not. An attorney licensed there can tell you what works.",
    };
  }
  if (a.existing === "signed-not-recorded") {
    return {
      ...base,
      urgent: true,
      verdict: "fix-now",
      headline: "An unrecorded TODI does not work. It must be recorded before death",
      summary: "Illinois requires a TODI to be recorded with the county recorder before the owner dies. If the owner dies first, the instrument is void and the property can go through probate. Recording usually costs a modest county fee. It is worth having an attorney check the signing and witnessing before it is recorded, because a defect there also voids it.",
    };
  }
  if (a.existing === "recorded") {
    return {
      ...base,
      verdict: "check",
      headline: "You may already be covered. Check three things",
      summary: "A recorded TODI usually keeps the property out of probate. Check that the beneficiary it names is still living and still the person you want, that it names a backup, and that nothing since (a divorce, a new child, a sale or refinance into a new name) has changed the picture.",
    };
  }
  if (a.title === "joint-spouse" || a.title === "joint-other") {
    return {
      ...base,
      verdict: "later-death",
      headline: "Joint ownership handles the first death. A TODI can cover the second",
      summary: a.title === "joint-spouse"
        ? "If you and your spouse hold the property as joint tenants or tenants by the entirety, it usually passes to the survivor without probate. A TODI signed by both of you takes effect only after the last owner dies, so it can keep the property out of probate the second time."
        : "If you hold the property with someone as joint tenants with right of survivorship, it usually passes to the survivor. If it is held as tenants in common, your share can go through probate. A TODI can cover your share or the last owner's death, depending on how it is titled.",
    };
  }
  return {
    ...base,
    verdict: "could-fit",
    headline: a.existing === "unsure" ? "Find out whether one was recorded. If not, a TODI could fit" : "A TODI could keep this property out of probate",
    summary: "For Illinois real estate in your name alone, a recorded TODI usually passes it to the people you name without probate, while you keep full control during your life. It is one of the lowest-cost ways to do this, but it covers only the property, and it has to be signed and recorded exactly right.",
  };
}
