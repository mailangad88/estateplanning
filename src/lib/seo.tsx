import { firm, servedStates } from "@/config/firm";
import { stateNames } from "@/lib/served-state-names";
import { SITE_URL } from "@/config/site";

/** Public site URL, used for canonical links, the sitemap and structured data. */
export { SITE_URL };

export function abs(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Stable node ids so every page can reference the firm and attorney defined once in the layout. */
export const ORG_ID = `${SITE_URL}/#organization`;
/**
 * The reviewer node. While firm.publishAttorneyName is off the site names no attorney, so reviewedBy and
 * ProfilePage point at the firm itself and no Person node is published.
 */
export const ATTORNEY_ID = firm.publishAttorneyName ? `${SITE_URL}/#attorney` : ORG_ID;

function breadcrumbList(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return { "@context": "https://schema.org", ...breadcrumbList(items) };
}

export interface ArticleLdInput {
  title: string;
  description: string;
  path: string;
  updated: string;
  published?: string;
  /** True only when the attorney has reviewed the page. Controls reviewedBy and lastReviewed. */
  reviewed?: boolean;
  /** BlogPosting for blog posts, Article otherwise. */
  type?: "Article" | "BlogPosting";
  crumbs: { name: string; path: string }[];
}

/** One @graph per article page: WebPage, Article or BlogPosting, and BreadcrumbList. The FAQPage block is emitted by the FAQ list. */
export function articleLd(input: ArticleLdInput) {
  const pageId = `${abs(input.path)}#webpage`;
  const articleId = `${abs(input.path)}#article`;
  const webPage: Record<string, unknown> = {
    "@type": "WebPage",
    "@id": pageId,
    url: abs(input.path),
    name: input.title,
    description: input.description,
    dateModified: input.updated,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    breadcrumb: { "@id": `${abs(input.path)}#breadcrumb` },
    mainEntity: { "@id": articleId },
  };
  if (input.reviewed === true) {
    webPage.reviewedBy = { "@id": ATTORNEY_ID };
    webPage.lastReviewed = input.updated;
  }
  return {
    "@context": "https://schema.org",
    "@graph": [
      webPage,
      {
        "@type": input.type ?? "Article",
        "@id": articleId,
        headline: input.title,
        description: input.description,
        mainEntityOfPage: { "@id": pageId },
        datePublished: input.published ?? input.updated,
        dateModified: input.updated,
        author: { "@id": ORG_ID },
        publisher: { "@id": ORG_ID },
      },
      { "@id": `${abs(input.path)}#breadcrumb`, ...breadcrumbList(input.crumbs) },
    ],
  };
}

/**
 * "123 Main St, Suite 4, Naperville, IL 60540" becomes a schema.org PostalAddress, which Google reads for
 * local results. Anything that does not parse is passed through as text.
 */
export function postalAddress(raw: string): string | Record<string, string> {
  const m = raw.trim().match(/^(.+),\s*([^,]+),\s*([A-Z]{2})\s+(\d{5}(?:-\d{4})?)$/);
  if (!m) return raw;
  return { "@type": "PostalAddress", streetAddress: m[1].trim(), addressLocality: m[2].trim(), addressRegion: m[3], postalCode: m[4], addressCountry: "US" };
}

function legalServiceNode() {
  const node: Record<string, unknown> = {
    "@type": ["Organization", "LegalService"],
    "@id": ORG_ID,
    name: firm.firmLegalName,
    alternateName: firm.brandName,
    url: SITE_URL,
    telephone: firm.phone,
    address: postalAddress(firm.officeAddress),
    openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: firm.openingHours.days, opens: firm.openingHours.opens, closes: firm.openingHours.closes },
    areaServed: stateNames(servedStates()).map((name) => ({ "@type": "State", name, containedInPlace: { "@type": "Country", name: "United States" } })),
    knowsAbout: ["Estate planning", "Wills", "Revocable living trusts", "Powers of attorney", "Probate", "Trust administration"],
  };
  if (firm.publishAttorneyName) node.employee = { "@id": ATTORNEY_ID };
  if (firm.sameAs.length) node.sameAs = firm.sameAs;
  return node;
}

/**
 * The responsible attorney as a Person: the reviewer every approved page points to (reviewedBy).
 * Name and job title only. The site does not publish an attorney bio or credentials.
 */
function attorneyNode() {
  return {
    "@type": "Person",
    "@id": ATTORNEY_ID,
    name: firm.attorneyName,
    jobTitle: firm.attorneyTitle,
  };
}

/** Site-wide graph rendered once by the layout: website, firm and attorney. Pages reference these by @id. */
export function siteGraphLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: firm.brandName, publisher: { "@id": ORG_ID } },
      legalServiceNode(),
      ...(firm.publishAttorneyName ? [attorneyNode()] : []),
    ],
  };
}

/** Standalone firm node for pages that override a field, such as areaServed on state pages. */
export function legalServiceLd() {
  const { "@id": _id, ...node } = legalServiceNode();
  return { "@context": "https://schema.org", ...node, ...(firm.publishAttorneyName ? { employee: { "@type": "Attorney", name: firm.attorneyName } } : {}) };
}

export function howToLd(input: { name: string; description: string; steps: { name: string; text: string }[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: input.name,
    description: input.description,
    step: input.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text })),
  };
}

export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

/**
 * Title for the <title> tag (the H1 keeps the full title). Search results cut titles at about 60 characters,
 * so a title over 65 characters with a "Topic: detail" shape keeps only the topic when that is 25+ characters.
 * The brand suffix is added by the layout template.
 */
export function seoTitle(title: string): string {
  if (title.length <= 65) return title;
  const head = title.split(": ")[0];
  return head !== title && head.length >= 25 && head.length <= 65 ? head : title;
}

/** Longest <title> that shows in full in a search result, near enough (Google cuts at about 600px). */
export const TITLE_FIT = 65;
const BRAND_SUFFIX = ` | ${firm.brandName}`;

/**
 * Page title for Next metadata. The layout template adds " | Family Future Planning"; when the page title
 * plus that suffix would run past TITLE_FIT, the suffix is dropped (an absolute title) so the words that
 * describe the page are the ones searchers see. The brand still shows as the site name in results.
 */
export function pageTitle(title: string): string | { absolute: string } {
  return title.length + BRAND_SUFFIX.length <= TITLE_FIT ? title : { absolute: title };
}

/**
 * Meta description that fits a search result snippet (about 160 characters). A longer one is cut at the
 * last full sentence that fits, or failing that at a word boundary with an ellipsis. The page itself
 * keeps the full text.
 */
export function metaDescription(text: string, max = 160): string {
  const t = text.trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max + 1);
  const sentenceEnd = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  if (sentenceEnd >= 70) return t.slice(0, sentenceEnd + 1);
  const space = t.slice(0, max).lastIndexOf(" ");
  return `${t.slice(0, space > 0 ? space : max - 1).replace(/[,;:\s]+$/, "")}…`;
}

/*
 * Search Console (2026-12-13): glossary pages showed for "what is a living trust" (719 impressions, position 5)
 * and "what is a power of attorney" (position 4) with no clicks. The old titles ("Living trust: meaning in
 * estate planning...") did not repeat the question people typed. Glossary titles now ask it.
 */
const KEEP_CASE = /^(HIPAA|POLST|QTIP|UTMA|ABLE|TOD|POD|ILIT|TODI|DNR|Illinois|Medicaid|Form|\(?[A-Z]{2,}\)?)$/;
/** Terms read as a mass noun or a rule, not "a ___": "What is probate?", not "What is a probate?". */
const NO_ARTICLE = new Set([
  "probate", "incapacity", "intestate", "intestate succession", "per capita", "per stirpes", "portability",
  "community property", "undue influence", "domicile", "escheat", "decanting", "testamentary capacity",
  "transfer-on-death", "payable-on-death", "trust funding", "fiduciary duty", "step-up in basis", "tenancy by the entirety", "estate tax", "inheritance tax",
  "joint tenancy with right of survivorship", "independent administration", "supervised administration",
  "renunciation of will", "publication of notice", "formal proof of will", "medicaid estate recovery",
  "waiver of bond",
]);
/** Plural terms: "What are letters of office?" */
const PLURAL = new Set(["digital assets", "letters of administration", "letters of office", "letters testamentary"]);
/** Adjectives and Latin phrases read better as "What does ___ mean?" */
const DOES_MEAN = new Set(["intestate", "per stirpes", "per capita"]);
/** Terms that take "the": there is only one of each. */
const THE_ARTICLE = new Set([
  "unlimited marital deduction", "annual gift tax exclusion", "medicaid look-back period", "slayer rule",
  "claims bar date", "spouse's award", "child's award", "homestead exemption", "community spouse resource allowance",
  "elective share", "residuary estate", "probate estate", "illinois form 700", "generation-skipping transfer tax",
]);

function lowerTerm(term: string): string {
  return term
    .split(" ")
    .map((w) => (KEEP_CASE.test(w.replace(/[(),]/g, "")) || /[A-Z].*[A-Z]/.test(w) ? w : w.toLowerCase()))
    .join(" ");
}

/** "What is a living trust?", "What is probate?", "What are digital assets?", "What is the slayer rule?", "What does per stirpes mean?" */
export function glossaryQuestion(term: string): string {
  const lower = lowerTerm(term);
  const key = term.replace(/\s*\(.*?\)\s*/g, " ").trim().toLowerCase();
  if (PLURAL.has(key)) return `What are ${lower}?`;
  if (DOES_MEAN.has(key)) return `What does ${lower} mean?`;
  if (NO_ARTICLE.has(key)) return `What is ${lower}?`;
  if (THE_ARTICLE.has(key)) return `What is the ${lower}?`;
  // Sound, not spelling: "a UTMA account" (you-tee-em-ay), "a unanimous", "an heir".
  const vowelSound = (/^[aeiou]/i.test(key) && !/^(uni|use|eu|utma)/i.test(key)) || /^(heir|hour|honest)/i.test(key);
  const article = vowelSound ? "an" : "a";
  return `What is ${article} ${lower}?`;
}

/** Glossary page title: the question, then as much of "meaning and an example" as fits. */
export function glossaryTitle(term: string): string {
  const q = glossaryQuestion(term);
  const tails = q.endsWith("mean?") ? [" Plain English, with an example", " With an example", ""] : [" Meaning, with an example", " Meaning and example", ""];
  for (const tail of tails) {
    if ((q + tail).length <= TITLE_FIT) return q + tail;
  }
  return q;
}

/**
 * City page title. Search Console showed these pages for "[city] il estate planning lawyer" (St. Charles at
 * position 7, Palatine 8, Naperville 9) while the title said only "Estate planning in X". The referral network
 * finds the visitor an attorney, so "Find an estate planning attorney" is accurate and matches the search.
 */
export function cityTitle(city: string, abbr: string): string {
  const base = `Find an estate planning attorney in ${city}, ${abbr}`;
  const withTail = `${base}: flat-fee wills and trusts`;
  return withTail.length <= TITLE_FIT ? withTail : base;
}
