import type { BusinessStructure } from "@/lib/fees";

/**
 * Single source of firm facts, read by every page, footer, schema block and email.
 * Values in square brackets are unfilled; `npm run launch-check`
 * blocks production deploys until they are replaced.
 */
export const firm = {
  brandName: "Family Future Planning", // matches familyfutureplanning.com
  /** Angad, 2026-11-08. */
  firmLegalName: "Singh & Kaur Law LLC",
  attorneyName: "Sargun Singh",
  attorneyTitle: "Estate planning attorney",
  /**
   * Whether the attorney's name may appear on public pages or in structured data. Off (Angad, 2026-11-06):
   * the site names no attorney; review stays a process, unnamed. Internal screens still use attorneyName.
   */
  publishAttorneyName: false,
  /** How public pages refer to the reviewer while the name is not published. */
  attorneyPublicLabel: "a licensed Illinois estate planning attorney",
  /** Intake line, answered by the attorney (Angad, 2026-11-06). */
  phone: "(630) 656-3059",
  /** Public contact email for the site (a company address, separate from the attorney). */
  email: "hello@familyfutureplanning.com", // Angad, 2026-11-08
  /** "Street, City, ST 12345" so postalAddress() in src/lib/seo.tsx can split it for structured data. Angad, 2026-11-08. */
  officeAddress: "3602 Grand View Court, St Charles, IL 60175",
  officeHours: "Monday to Sunday, 8 am to 7 pm",
  /** Same hours in schema.org form for structured data. */
  openingHours: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "08:00", closes: "19:00" },
  /** What the site promises about response time. Keep it true. */
  responseTime: "the same day during office hours", // Angad, 2026-11-08
  /** Profile URLs (state bar, Google Business Profile and similar) that identify the firm. Empty omits sameAs from structured data. */
  sameAs: [
    // Free profiles that name this site, added 2026-12-13. Add Bing Places, Yelp, BBB, Facebook,
    // LinkedIn and Apple once each listing is verified and has a public URL. Keep NAP identical.
    "https://www.youtube.com/@familyfutureplanning",
    "https://nextdoor.com/page/family-future-planning-st-charles-il/",
    "https://www.crunchbase.com/organization/family-future-planning",
    "https://www.bbb.org/us/il/saint-charles/profile/estate-planning-attorney/family-future-planning-0654-1000155917",
  ] as string[],
  /**
   * Booking page embedded after a consult request (Calendly, Cal.com, Lawmatics or Clio Grow).
   * Must be an https URL the scheduler allows in an iframe. Null keeps the "our team will reach out"
   * message and loads nothing from a third party.
   */
  schedulerUrl: null as string | null,
  /**
   * Cal.com booking link as "username/event-slug". When valid it replaces the iframe with the hosted
   * Cal.com inline embed, which reports bookings back to the site. Null or malformed falls back to schedulerUrl.
   */
  calcomLink: (/^[a-z0-9_-]+\/[a-z0-9_-]+$/i.test(process.env.NEXT_PUBLIC_CALCOM_LINK ?? "")
    ? process.env.NEXT_PUBLIC_CALCOM_LINK!
    : null) as string | null,
  /** Number visitors can text. Must be registered for business texting (10DLC) before launch. Null hides the Text button. */
  textNumber: null as string | null,
  /**
   * Structure the platform operates under. "in_firm" (Model A in the plan) means
   * the platform is the firm's own marketing and intake department.
   * Changing this changes which fee types the fee engine will allow.
   */
  structure: "in_firm" as BusinessStructure,
  /**
   * Dynamic number insertion. Keys: "source/medium" (exact), "source" (any medium), or "*" + "/medium" (any source).
   * The first-touch source of the visit picks the number; anything unmatched shows `phone`.
   * Each number must be a real call-tracking line forwarding to the office before launch.
   */
  trackingNumbers: {
    // Add real call-tracking lines here when they exist, e.g. "google/cpc": "(312) 555-0100".
  } as Record<string, string>,
};

/**
 * The first call the site leads with (Angad, 2026-12-15, paraphrased: offer a free 15-minute consult with Sargun to
 * understand their needs, rather than leading with prices). Every booking button, the home hero, service pages, /pricing
 * and /book read these, so the length, the price or the name changes in one place.
 * `withName` is the only place the site shows the attorney's name in page copy; null goes back to unnamed.
 */
export const consult = {
  minutes: 15,
  free: true,
  withName: "Sargun Singh" as string | null,
};
/** "with Sargun Singh" or "with an estate planning attorney". */
export const CONSULT_WITH = consult.withName ? `with ${consult.withName}` : "with an estate planning attorney";
/** Short button label: "Free 15-min consult". */
export const CONSULT_SHORT = `${consult.free ? "Free " : ""}${consult.minutes}-min consult`;
/** Main button label: "Book a free 15-minute consult". */
export const CONSULT_CTA = `Book a ${consult.free ? "free " : ""}${consult.minutes}-minute consult`;
/** Sentence form: "a free 15-minute consultation with Sargun Singh". */
export const CONSULT_PHRASE = `a ${consult.free ? "free " : ""}${consult.minutes}-minute consultation ${CONSULT_WITH}`;

export interface Package {
  /** Stable id used on engagements: essentials (good), complete (better), legacy (best) */
  id: "essentials" | "complete" | "legacy";
  name: string;
  price: string;
  for: string;
  includes: string[];
  /** Standing exclusions printed on the engagement letter for this package */
  excludes: string[];
}

/**
 * Sitewide disclaimer (Sargun Singh, 2026-10-25, typos fixed; referral sentence dropped by Angad 2026-11-26 now that the site names Singh & Kaur Law LLC). Shown in the footer, on /book and on every
 * public form.
 */
export const SITE_DISCLAIMER =
  "All information on this website is for educational purposes only. It does not constitute legal advice, and it does not create an attorney-client relationship.";

export const SITE_DISCLAIMER_ES =
  "Toda la información de este sitio web es solo educativa. No constituye asesoría legal ni crea una relación abogado-cliente.";

/**
 * Every price the site shows, in one place. Values come from the attorney. A value can be a price
 * ("$1,800") or a phrase ("Quoted after your first call"). An unfilled value blocks the production build.
 */
export const fees = {
  /** Angad, 2026-10-31: Basic (Essentials) $2,500, second tier (Complete) $3,500, third tier custom. One flat price per plan, whether for one person or a couple. */
  essentials: "$2,500",
  complete: "$3,500",
  legacy: "Custom quote",
};

/** Essentials and Complete include exactly one round of revisions (Sargun Singh 2026-10-25; Angad 2026-10-31). Legacy sets revisions in its custom quote. */
export const PACKAGE_REVISIONS = "One round of revisions to your documents";

/** Flat-fee packages shown on /pricing. Prices are set by the firm. */
export const packages: Package[] = [
  { id: "essentials", name: "Essentials", price: fees.essentials, for: "One person or a couple with modest assets and no minor children.", includes: ["Will (each spouse)", "Guardian nominations if you have children", "Durable financial power of attorney", "Healthcare power of attorney, living will and HIPAA release", "Signing ceremony", PACKAGE_REVISIONS], excludes: ["Revisions after the first round", "Trust drafting", "Real estate deeds", "Tax planning", "Court proceedings"] },
  { id: "complete", name: "Complete", price: fees.complete, for: "Homeowners and families with minor children. The usual fit for families with a home, not the right fit for everyone.", includes: ["Revocable living trust", "Pour-over will", "Financial and healthcare powers of attorney", "Living will and HIPAA release", "Deed transfer of your home into the trust", "Funding checklist plus one review", "Signing ceremony", PACKAGE_REVISIONS], excludes: ["Revisions after the first round", "Tax planning beyond the trust", "Deeds not listed in the custom scope", "Court proceedings"] },
  { id: "legacy", name: "Legacy", price: fees.legacy, for: "Blended families, business owners, property in more than one state, special needs planning or larger estates.", includes: ["Everything in Complete", "Special needs or children's trust provisions", "Additional deeds", "Business interest assignment", "Coordination with your financial advisor or CPA", "Revisions as set in your custom quote"], excludes: ["Court proceedings", "Tax return preparation", "Work outside the custom scope"] },
];

/**
 * The state the firm launches in (Angad confirmed Illinois, 2026-10-06). Content for it is written first and
 * reviewed first, whatever SERVED_STATES says on a given deploy.
 */
export const LAUNCH_STATE = { abbr: "IL", name: "Illinois", slug: "illinois" } as const;

/** States the firm is licensed in and accepts leads from. "XX" is the placeholder. */
export function servedStates(): string[] {
  const raw = process.env.SERVED_STATES ?? process.env.NEXT_PUBLIC_SERVED_STATES ?? "XX";
  return raw
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
}

const STATE_NAMES: Record<string, string> = { IL: "Illinois", NJ: "New Jersey" };
function servedNames(): string[] {
  const names = servedStates().map((c) => STATE_NAMES[c]).filter(Boolean);
  return names.length ? names : ["Illinois"];
}
/** "Illinois" or "Illinois and New Jersey", from SERVED_STATES. Every "we serve" sentence uses these. */
export const SERVED_AND = servedNames().join(" and ");
/** "Illinois" or "Illinois or New Jersey". */
export const SERVED_OR = servedNames().join(" or ");

export const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL", "GA", "HI", "ID", "IL", "IN",
  "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH",
  "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT",
  "VT", "VA", "WA", "WV", "WI", "WY",
] as const;

/** Optional extras the attorney can add to a package. The attorney sets each price on the engagement. */
export const addOns = [
  { id: "annual_review", name: "Annual review plan", description: "A yearly check that the plan still matches your family and assets." },
  { id: "extra_parcel", name: "Additional real estate parcel", description: "Deed transfer of one more property into the trust." },
  { id: "document_storage", name: "Original document safekeeping", description: "The firm keeps your signed originals in safekeeping." },
  { id: "pet_trust", name: "Pet trust", description: "Funds and instructions for the care of a pet." },
  { id: "digital_assets", name: "Digital asset provisions", description: "Access to online accounts and digital property." },
  { id: "notary_witness", name: "Notary and witness package", description: "The firm supplies the notary and witnesses at the signing." },
] as const;

/**
 * How retainer payments are received and split over time. The attorney sets these.
 *
 * `account` defaults to "trust" on purpose. Whether a flat fee paid in advance is earned on receipt
 * (operating account) or must sit in the client trust account until earned differs by state and
 * is governed by Rules 1.5 and 1.15 and the engagement letter wording. Trust is the safe default:
 * putting unearned money in operating is a violation, while holding earned money in trust only
 * needs a later transfer. Switch to "operating" only after confirming your state allows it and the
 * letter says so. Every payment records the account it was directed to.
 *
 * Plans never carry interest or a financing charge: the installments add up to exactly the fee.
 */
export const retainerPayments = {
  account: "trust" as "trust" | "operating",
  plan: {
    enabled: true,
    maxInstallments: 6,
    /** Minimum deposit as a percent of the total fee */
    minDepositPercent: 25,
    /** Smallest installment, in cents */
    minInstallmentCents: 10_000,
    /** Fees below this are paid in full */
    minTotalCents: 50_000,
    /** Days after the due date before an unpaid installment is flagged late */
    lateGraceDays: 3,
  },
};
