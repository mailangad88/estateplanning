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
