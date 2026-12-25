import type { Metadata } from "next";
import Link from "next/link";
import { CONSULT_CTA, CONSULT_PHRASE, CONSULT_WITH, consult, fees, firm, packages as PACKAGES, SERVED_AND, SERVED_OR } from "@/config/firm";
import { Rich, RichFaqList } from "@/components/money-page";
import { Breadcrumbs, Cta } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { breadcrumbLd, JsonLd, abs, ORG_ID } from "@/lib/seo";

export const metadata: Metadata = {
  title: "What estate planning costs: flat-fee packages",
  description: `What estate planning costs at ${firm.brandName}: flat fees for wills, living trusts and powers of attorney, what each package includes, and what changes the price.`,
  alternates: { canonical: "/pricing" },
};

const ROWS: string[][] = [
  ["Fits", "One person or a couple, modest assets, no minor children", "Homeowners and families with minor children", "Blended families, business owners, property in more than one state, special needs planning, larger estates"],
  ["Flat fee (one person or a couple)", fees.essentials, fees.complete, fees.legacy],
  ["Will", "Yes", "Pour-over will", "Pour-over will"],
  ["Revocable living trust", "No", "Yes", "Yes, with advanced provisions"],
  ["Durable financial power of attorney", "Yes", "Yes", "Yes"],
  ["Healthcare power of attorney, living will, HIPAA", "Yes", "Yes", "Yes"],
  ["Guardian nominations", "If you have children", "Yes", "Yes"],
  ["Deed for your primary home into the trust", "Not applicable", "Yes", "Yes, plus other properties"],
  ["Funding help (accounts, beneficiaries)", "Checklist", "Checklist plus one review", "Checklist plus one review"],
  ["Revisions to your documents", "One round", "One round", "Set in your custom quote"],
  ["Special needs trust, business succession coordination", "No", "Optional add-on", "Included or priced in the quote"],
];

const ADDONS = ["Additional real estate deed", "Pet trust", "Digital assets provisions", "Beneficiary designation review", "Annual review plan", "Remote notary or witness coordination", "Update or amendment to an existing plan", "Review of an existing plan (written summary)"];

const FAQS = [
  { q: "Why flat fees instead of hourly?", a: "You know the full cost before you commit, and you can call with questions without watching the clock. Hourly billing suits uncertain or disputed matters, and the attorney says so in advance when something is billed that way." },
  { q: "Does the first consultation cost anything?", a: `No. The first call is ${CONSULT_PHRASE}. It is there to understand what your family needs, and nothing is charged unless you later sign an engagement agreement.` },
  { q: "Why is a trust more expensive than a will?", a: "It is more documents and more work: the trust, a pour-over will, a deed and funding instructions. Whether it is worth it depends on probate costs in your state, the property you own and your family. See [will vs trust](/learn/trusts/will-vs-trust)." },
  { q: "What is not included?", a: "Probate, trust administration, litigation and will contests, tax return preparation, Medicaid applications, deeds for property outside the state, and work needed because your situation turns out to be more complex than described. The attorney tells you before doing extra work and quotes the difference in writing." },
  { q: "Are there other costs?", a: `Recording a deed costs a county recording fee, which differs by county in ${SERVED_AND}. Notary or witness fees may apply, and extra complexity may add cost. The engagement agreement lists them.` },
  { q: "Why do online services cost less?", a: "They sell forms. You complete the questions, and nobody checks whether the result fits your facts or your state. Some people are comfortable with that. An attorney's fee pays for review and advice. See [online will vs estate attorney](/compare/online-will-vs-estate-attorney)." },
  { q: "Do you offer payment plans?", a: "Ask on your first call about payment plans. If only the most urgent documents are wanted first, such as a power of attorney and healthcare directive, ask about doing those on their own." },
  { q: "Do you offer discounts, or update my plan if the law changes?", a: "The same flat fee covers one person or a couple. Ask the attorney you are matched with how they handle updates when the law changes. See [updating your estate plan](/learn/basics/when-to-update-your-estate-plan)." },
];

export default function Pricing() {
  return (
    <>
      <PageHero
        crumbs={<Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Pricing" }]} />}
        kicker="Pricing"
        path="/pricing"
        art="SpotCalendarReview"
        title="What estate planning costs"
      >
        <p className="cta-row no-print">
          <Link className="button" href="/book?from=pricing-hero">{CONSULT_CTA}</Link>
          <Link className="button secondary" href="/plan-finder">Start the plan finder</Link>
        </p>
        <p className="consult-note no-print">
          Not sure which plan you need? Start with {CONSULT_PHRASE}. We listen first, then tell you which package fits, if any.
        </p>
      </PageHero>
      <div className="answer">
        <strong>In short</strong>
        The first step is {CONSULT_PHRASE}, so we understand your family before talking price. Attorneys in our network charge flat fees for estate planning, quoted in writing before you pay. A will-based plan is a flat{" "}
        {fees.essentials} and a plan with a living trust is a flat {fees.complete}, for one person or a couple, each with one round of revisions. Complex situations such as blended families, business interests or property in more than one
        state are quoted after a short consult. Everything included and excluded is listed below.
      </div>

      <h2>The three packages</h2>
      <ul className="cards price-tiers">
        {PACKAGES.map((p) => (
          <li key={p.name} className={`card price-tier${p.id === "complete" ? " is-featured" : ""}`}>
            <span className="tag">{p.price}</span>
            <h3>{p.name}</h3>
            <p className="notice">{p.for}</p>
            <ul className="price-tier__list">{p.includes.map((i) => <li key={i}>{i}</li>)}</ul>
            <Link className="button" href={`/book?from=pricing-${p.id}`}>{CONSULT_CTA}</Link>
          </li>
        ))}
      </ul>
      <p className="notice price-tiers__note">
        Start with a free {consult.minutes}-minute call {CONSULT_WITH}. You see the fee in writing before you sign anything.
      </p>

      <h2>Compare the packages</h2>
      <div className="table-wrap price-compare" role="region" aria-label="Package comparison table" tabIndex={0}>
        <table>
          <thead>
            <tr><th scope="col"></th>{PACKAGES.map((p) => <th key={p.name} scope="col">{p.name}</th>)}</tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r[0]}>
                <th scope="row">{r[0]}</th>
                {r.slice(1).map((c, i) => <td key={i}><Rich text={c} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Complete is the usual fit for families with a home and children. It is not the right package for everyone, and if Essentials fits you, the attorney should say so.</p>

      <h2>The fine print</h2>
      <p>Tap any line to open it. Nothing here is hidden from the written quote you get before you pay.</p>
      <div className="fine-print">
        <details>
          <summary><h3>What is not included</h3></summary>
          <p>Probate or trust administration (see below), litigation or will contests, tax return preparation, Medicaid applications, deeds for property outside your state, and work needed because your situation turns out to be more complex than described. If that happens, the attorney tells you before doing the extra work and quotes the difference in writing.</p>
        </details>
        <details>
          <summary><h3>Add-ons</h3></summary>
          <p>Each add-on is quoted by the attorney before any work starts.</p>
          <ul>{ADDONS.map((a) => <li key={a}>{a}</li>)}</ul>
        </details>
        <details>
          <summary><h3>Probate and trust administration</h3></summary>
          <p>Ask on your first call about probate help and how it is billed. The attorney gives a written estimate before any work starts. Trustee help, whether a single consult, guided administration or full administration, is also quoted by the attorney before any work starts. Court costs, appraisals and publication fees are paid separately. See <Link href="/probate">probate</Link> and <Link href="/trust-administration">trust administration</Link>.</p>
        </details>
        <details open>
          <summary><h3>What changes the price</h3></summary>
          <ul>
            <li>A second or third property, or property in another state</li>
            <li>A blended family or children from earlier relationships</li>
            <li>A beneficiary with special needs</li>
            <li>A business, rental properties or large retirement accounts</li>
            <li>Tax planning for estates near the federal exemption (see <Link href="/guides/estate-and-inheritance-taxes">estate and inheritance taxes</Link>)</li>
            <li>Documents that need to be fixed after a divorce, death or move</li>
          </ul>
          <p>The <Link href="/tools/probate-cost-estimator">probate cost estimator</Link> and the <Link href="/tools/will-or-trust">will or trust comparison</Link> help you see which way your situation points before you call.</p>
        </details>
        <details>
          <summary><h3>How you pay</h3></summary>
          <p>Ask on your first call about payment plans. Before you sign, the attorney explains the deposit, when the balance is due, which payment methods they accept, and how advance fees are held under {SERVED_OR} rules. You get a receipt.</p>
        </details>
      </div>
      <p className="notice"><strong>Fee disclaimer.</strong> Fees depend on the facts of your situation. The fee shown is a starting point and is not an offer. The final fee is stated in your written engagement agreement. Fees do not include court costs, recording fees or third-party charges.</p>
      <p className="notice">Prices belong on this page so you do not have to book a call to find out. If your situation needs a different price, you hear it before you pay anything.</p>

      <p className="cta-row no-print">
        <Link className="button" href="/book?from=pricing">{CONSULT_CTA}</Link>
        <Link className="button secondary" href="/wills">Wills</Link>
        <Link className="button secondary" href="/living-trusts">Living trusts</Link>
      </p>
      <RichFaqList faqs={FAQS} />
      <Cta />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing" }]), { "@context": "https://schema.org", "@type": "WebPage", name: "What estate planning costs", url: abs("/pricing"), mainEntity: { "@id": abs("/pricing#packages") } }, packagesLd()]} />
    </>
  );
}

/**
 * The packages as an OfferCatalog so search engines and AI assistants can quote the flat fees exactly.
 * A phrase price ("Custom quote") is listed without a number. Starting fees, stated as such.
 */
function packagesLd() {
  const area = SERVED_AND ? SERVED_AND.split(" and ").map((name) => ({ "@type": "State", name })) : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    "@id": abs("/pricing#packages"),
    name: "Flat-fee estate planning packages",
    url: abs("/pricing"),
    itemListElement: PACKAGES.map((p) => {
      const amount = Number(p.price.replace(/[^0-9.]/g, ""));
      return {
        "@type": "Offer",
        name: `${p.name} estate planning package`,
        description: `${p.for} Includes: ${p.includes.join("; ")}.`,
        url: abs("/pricing"),
        areaServed: area,
        itemOffered: { "@type": "Service", name: `${p.name} estate plan`, serviceType: "Estate planning", provider: { "@id": ORG_ID } },
        ...(amount > 0
          ? { priceSpecification: { "@type": "PriceSpecification", price: amount, priceCurrency: "USD", description: "Starting flat fee; the final fee is set in the written engagement agreement." } }
          : { description: `${p.for} Priced by custom quote.` }),
      };
    }),
  };
}
