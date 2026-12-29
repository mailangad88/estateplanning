import { FIGURES, usdMillions } from "@/config/figures";
import type { CaptureTool } from "@/lib/lead";
/** The launch state. State-based tools preselect it unless the link carries ?state=XX. */
export const DEFAULT_TOOL_STATE = (process.env.NEXT_PUBLIC_DEFAULT_STATE ?? "IL").toUpperCase();

/** The job a visitor came to do. The /tools hub groups by it and each tool page suggests tools from the same group. */
export type ToolGroup = "start" | "family" | "after-death" | "parents" | "money";

export interface ToolInfo {
  slug: string;
  title: string;
  description: string;
  answer: string;
  group: ToolGroup;
}

export const TOOL_GROUPS: { id: ToolGroup; title: string; lead: string }[] = [
  { id: "start", title: "Not sure where to start?", lead: "Two minutes each. You see your answer right away, with no sign-up needed to start." },
  { id: "family", title: "Protecting your children and family", lead: "Who raises the children, who gets what, and whether the paperwork says what you mean." },
  { id: "money", title: "Your home, probate and taxes", lead: "What would go through probate, what it could cost, and whether Illinois estate tax applies." },
  { id: "after-death", title: "After someone has died", lead: "For executors and families settling an estate in Illinois." },
  { id: "parents", title: "Caring for an aging parent", lead: "Nursing home costs, Medicaid and planning while a parent can still sign." },
];

export { RETIRED_QUIZZES, RETIRED_TOOLS } from "@/config/retired-tools";

export const TOOLS: ToolInfo[] = [
  {
    slug: "plan-readiness-assessment",
    title: "Estate plan readiness score",
    description: "Ten quick questions that show how protected your family is today and where the gaps are.",
    answer: "Answer 10 quick questions to get a score out of 100 and a plain-language list of the gaps in your plan.",
    group: "start",
  },
  {
    slug: "will-or-trust",
    title: "Will or trust? A quick comparison",
    description: "Answer a few yes-or-no questions about your home, family and privacy to see whether a will or a living trust fits better.",
    answer: "A will is often enough for simpler estates; a living trust usually helps if you own a home, have property in more than one state, or want to avoid probate and keep things private.",
    group: "start",
  },
  {
    slug: "illinois-todi-checker",
    title: "Can a transfer on death instrument keep my Illinois home out of probate?",
    description: "Answer five questions about your Illinois home or land to see whether a TODI could pass it without probate, whether you are already covered, and what to watch for.",
    answer: "Often, yes. An Illinois transfer on death instrument (TODI) passes real estate to the people you name without probate, and you keep full control while you are alive. It must be signed with two witnesses and a notary and recorded with the county before death, and it covers only the real estate, not your accounts.",
    group: "money",
  },
  {
    slug: "probate-cost-estimator",
    title: "Probate cost estimator",
    description: "Estimate what probate could cost your family in Illinois, with court costs and fee assumptions you can adjust.",
    answer: "Probate costs come from court fees, attorney and executor fees, appraisals and time. Adjust the assumptions to match your state.",
    group: "money",
  },
  {
    slug: "life-insurance-needs",
    title: "Life insurance and guardian funding calculator",
    description: "Estimate how much life insurance would replace your income and pay off debts, and how much a guardian would need to raise your children.",
    answer: "A common way to size coverage adds debts, years of income, the mortgage and education costs, then subtracts savings and existing coverage.",
    group: "family",
  },
  {
    slug: "executor-workload",
    title: "Executor task planner",
    description: "Build a personal task list for settling an estate, based on what the person owned.",
    answer: "An executor's work depends on what the person owned. This planner builds the task list for your situation.",
    group: "after-death",
  },
  {
    slug: "plan-review-reminder",
    title: "Is it time to update my plan?",
    description: "Check whether your existing will or trust is due for a review, and set a free yearly reminder.",
    answer: "Plans are commonly reviewed every 3 to 5 years and after any major life change such as a birth, marriage, divorce, move or death.",
    group: "family",
  },
  {
    slug: "state-death-tax-checker",
    title: "Illinois estate tax calculator (with federal tax)",
    description: "Check Illinois estate tax above the $4 million exclusion and federal estate tax in one place, including the trap for married couples. Other states are covered too.",
    answer: "Illinois taxes estates above $4 million, and unlike the federal exemption that amount is not portable between spouses, so a married couple can owe Illinois tax even when no federal tax is due. Illinois has no inheritance tax. About a dozen states plus DC have an estate tax, and five have an inheritance tax.",
    group: "money",
  },
  {
    slug: "small-estate-checker",
    title: "Small estate checker: can the family skip probate in Illinois?",
    description: "See whether a loved one's estate may qualify for the Illinois small estate affidavit or a simplified process in another state.",
    answer: "In Illinois, a family can usually collect personal property without probate using a small estate affidavit when it totals $150,000 or less for deaths on or after August 15, 2025, not counting vehicles. The affidavit cannot transfer Illinois real estate. Other states set different limits and waiting periods.",
    group: "after-death",
  },
  {
    slug: "medicaid-savings-runway",
    title: "How long will our savings last in a nursing home?",
    description: "Estimate how many months savings could cover nursing home care before the Medicaid asset limit, with the spouse-at-home protection, and find the start of the 5-year look-back.",
    answer: "Divide what you can spend down by the monthly gap between care costs and income. A shortfall of $6,500 a month uses up $150,000 in roughly two years. What can be protected legally is a question for an elder law attorney, because gifts in the five-year look-back can cause penalties.",
    group: "parents",
  },
  {
    slug: "beneficiary-audit",
    title: "Beneficiary audit",
    description: "List your accounts and who is named on each, as categories only, and get a flagged list of gaps to fix.",
    answer: "A beneficiary form usually overrides your will, so an ex-spouse, a minor child or a blank form can send money where you don't intend. Check each form after any life change.",
    group: "family",
  },
  {
    slug: "guardian-picker",
    title: "Guardian picker: compare who could raise your children",
    description: "Compare up to three possible guardians on the priorities you choose, with notes on backups, money and the conversation to have.",
    answer: "Rate each person against what matters most to you. The best fit is a starting point for a conversation, not a verdict. Many parents also name a backup, and a court makes the final decision, so put your choice in a signed will.",
    group: "family",
  },
  {
    slug: "who-inherits",
    title: "Who inherits if there is no will?",
    description: "Pick your family and see a family tree with each heir's share under Illinois intestacy rules.",
    answer: "In Illinois with no will, a spouse and descendants split the estate half and half; a spouse alone or descendants alone take everything; with neither, parents, siblings and the children of deceased siblings share equally, with a double portion to a surviving parent if the other parent has died.",
    group: "start",
  },
  {
    slug: "probate-asset-sorter",
    title: "Which of my assets go through probate?",
    description: "Add your assets and how each is held to see which would go through probate, which pass outside it, and why.",
    answer: "Assets in your name alone with no beneficiary or surviving co-owner usually go through probate. Joint assets with survivorship, assets in a funded living trust, and accounts or property with a living named beneficiary or transfer on death designation usually pass outside it.",
    group: "money",
  },
  {
    slug: "inheritance-timeline",
    title: "When will I get my inheritance? A timeline",
    description: "Pick how the asset passes and see a visual timeline of the usual steps, with Illinois legal deadlines where confirmed.",
    answer: "It depends on how the asset passes. Beneficiary and joint assets often transfer within weeks, a living trust often takes months, and probate often takes about a year or more. A dispute or estate tax can add months or years.",
    group: "after-death",
  },
];
/**
 * Editable assumptions behind the calculators. These are general figures, not quotes.
 * The attorney must review them (and the state-specific notes) before launch.
 */
export const toolConfig = {
  probate: {
    /** Commonly cited range for total probate costs (court, attorney, executor, appraisal) as a share of the estate. */
    generalCostPercent: { low: 3, high: 7 },
    /** Typical time to close a straightforward probate, in months. */
    generalDurationMonths: { low: 6, high: 18 },
    /** Extra cost range for each additional state where real estate is held (ancillary probate), in dollars. */
    ancillaryPerStateDollars: { low: 2_000, high: 10_000 },
    /** Court filing and publication costs, in dollars, used when no state schedule applies. */
    filingCostsDollars: { low: 500, high: 2_000 },
  },
  /**
   * The firm's flat-fee range for a trust-based plan, in dollars. Leave null to show
   * "ask for a flat-fee quote" instead of a number. Must match what the firm actually charges.
   */
  trustPlanFeeDollars: null as { low: number; high: number } | null,
  /** Same for a will-based plan. */
  willPlanFeeDollars: null as { low: number; high: number } | null,
  /**
   * Capture points where the phone number is optional. The website chat asks for email first, so phone is optional there.
   * Research suggests gated downloads convert better with phone optional; add "guide" and
   * "exit_offer" here to test that. Intake and callback should always require it.
   * Tool result gates (readiness score, will-or-trust, probate cost) only ask for a phone as an
   * optional second step: the visitor came for a result, not a call (design council, 2026-11-06).
   */
  phoneOptionalFor: ["chat", "readiness_score", "will_vs_trust", "cost_calculator"] as CaptureTool[],
};

/** Federal estate tax basic exclusion per person for 2026 (One Big Beautiful Bill Act). Verify each year. */
export const FEDERAL_ESTATE_TAX_EXEMPTION_2026 = FIGURES.federalExemption;

/**
 * 2026 state estate tax exemption thresholds, in dollars, from secondary sources.
 * These change every year and must be verified by the attorney before launch.
 */
export const STATE_ESTATE_TAX_THRESHOLDS: Partial<Record<string, number>> = {
  CT: 13_600_000,
  DC: 4_990_000,
  HI: 5_490_000,
  IL: 4_000_000,
  MA: 2_000_000,
  MD: 5_000_000,
  ME: 7_160_000,
  MN: 3_000_000,
  NY: 7_350_000,
  OR: 1_000_000,
  RI: 1_838_000,
  VT: 5_000_000,
  WA: 3_076_000,
};

/** States with an inheritance tax (paid by some heirs, depending on their relationship). */
export const INHERITANCE_TAX_STATES = ["KY", "MD", "NE", "NJ", "PA"];

/**
 * California statutory compensation (Probate Code sections 10800 and 10810). The same
 * schedule applies to the personal representative and, separately, to the attorney.
 * Computed on the gross value of the probate estate. Above $25 million the court sets the fee.
 */
export const CA_STATUTORY_TIERS: { upTo: number; rate: number }[] = [
  { upTo: 100_000, rate: 0.04 },
  { upTo: 200_000, rate: 0.03 },
  { upTo: 1_000_000, rate: 0.02 },
  { upTo: 10_000_000, rate: 0.01 },
  { upTo: 25_000_000, rate: 0.005 },
];

/**
 * The calculator or decision tool that best fits an article, matched on words in its path.
 * First match wins, so the more specific patterns come first.
 */
const TOOL_BY_PATH: [RegExp, string][] = [
  [/without-a-will|intestate|intestacy|who-inherits|no-will/, "who-inherits"],
  [/how-long-does-probate|inheritance-take|when-will-i-get|how-long.*inherit/, "inheritance-timeline"],
  [/transfer-on-death-instrument|transfer-on-death-deed|(^|[/-])todi([/-]|$)|house-to-(your-)?(one-)?child|leave-the-house|after-buying-a-house/, "illinois-todi-checker"],
  [/probate-vs-non-probate|non-probate|go-through-probate|avoid-probate/, "probate-asset-sorter"],
  [/small-estate|skip-probate|bank-account-after-death/, "small-estate-checker"],
  [/inheritance-tax|estate-tax|death-tax/, "state-death-tax-checker"],
  [/medicaid|long-term-care|nursing-home|aging-parent/, "medicaid-savings-runway"],
  [/beneficiar|retirement-accounts|payable-on-death/, "beneficiary-audit"],
  [/guardian|new-baby|minor/, "guardian-picker"],
  [/probate/, "probate-cost-estimator"],
  [/will-vs-trust|living-trust|revocable/, "will-or-trust"],
  [/life-insurance/, "life-insurance-needs"],
];

export function toolFor(path: string): ToolInfo | undefined {
  const hit = TOOL_BY_PATH.find(([re]) => re.test(path));
  return hit ? TOOLS.find((t) => t.slug === hit[1]) : undefined;
}

/** Tools for the "next" list on a tool page: the same job first, then the start-here tools. */
export function relatedTools(slug: string, n = 3): ToolInfo[] {
  const self = TOOLS.find((t) => t.slug === slug);
  const others = TOOLS.filter((t) => t.slug !== slug);
  const same = others.filter((t) => t.group === self?.group);
  const start = others.filter((t) => t.group === "start" && t.group !== self?.group);
  return [...same, ...start, ...others].filter((t, i, all) => all.indexOf(t) === i).slice(0, n);
}

/** Which job each quiz serves, so the /tools hub can show quizzes next to the calculators for the same job. */
export const QUIZ_GROUP: Record<string, ToolGroup> = {
  "estate-planning-iq": "family",
  "parent-protection-check": "family",
  "blended-family-check": "family",
  "digital-legacy-check": "family",
  "illinois-probate-check": "money",
  "add-child-to-deed-check": "money",
  "heirs-probate-check": "after-death",
  "executor-readiness-quiz": "after-death",
  "incapacity-readiness-quiz": "parents",
};
