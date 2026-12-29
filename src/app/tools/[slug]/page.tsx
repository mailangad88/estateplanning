import type { Metadata } from "next";
import { pageTitle } from "@/lib/seo";
import ShareBar from "@/components/ShareBar";
import { notFound } from "next/navigation";
import { TOOLS, relatedTools } from "@/config/tools";
import { Breadcrumbs } from "@/components/ui";
import ToolList from "@/components/tools/ToolList";
import { PageHero } from "@/components/page-hero";
import { JsonLd, abs, breadcrumbLd } from "@/lib/seo";
import ProbateCost from "@/components/tools/ProbateCost";
import LifeInsurance from "@/components/tools/LifeInsurance";
import GuardianFund from "@/components/tools/GuardianFund";
import MedicaidLookback from "@/components/tools/MedicaidLookback";
import Readiness from "@/components/tools/Readiness";
import ExecutorPlanner from "@/components/tools/ExecutorPlanner";
import ReviewReminder from "@/components/tools/ReviewReminder";
import WillOrTrust from "@/components/tools/WillOrTrust";
import DeathTax from "@/components/tools/DeathTax";
import SmallEstate from "@/components/tools/SmallEstate";
import MedicaidRunway from "@/components/tools/MedicaidRunway";
import BeneficiaryAudit from "@/components/tools/BeneficiaryAudit";
import GuardianPicker from "@/components/tools/GuardianPicker";
import WhoInherits from "@/components/tools/WhoInherits";
import AssetSorter from "@/components/tools/AssetSorter";
import InheritanceTimeline from "@/components/tools/InheritanceTimeline";
import Todi from "@/components/tools/Todi";
import BookCta from "@/components/BookCta";
import { CONSULT_PHRASE } from "@/config/firm";
import StatePrefill from "@/components/tools/StatePrefill";
import { KitFaqs } from "@/components/page-kit";
import { TOOL_BOOKING } from "@/lib/book";

const COMPONENTS: Record<string, React.ComponentType> = {
  "probate-cost-estimator": ProbateCost,
  "life-insurance-needs": LifeInsurance,
  "plan-readiness-assessment": Readiness,
  "executor-workload": ExecutorPlanner,
  "plan-review-reminder": ReviewReminder,
  "will-or-trust": WillOrTrust,
  "state-death-tax-checker": DeathTax,
  "small-estate-checker": SmallEstate,
  "medicaid-savings-runway": MedicaidRunway,
  "beneficiary-audit": BeneficiaryAudit,
  "guardian-picker": GuardianPicker,
  "who-inherits": WhoInherits,
  "probate-asset-sorter": AssetSorter,
  "inheritance-timeline": InheritanceTimeline,
  "illinois-todi-checker": Todi,
};

/**
 * Smaller tools that now live as a section of a bigger one (2026-12-24 tools audit). Their old URLs
 * redirect to these anchors (src/config/retired-tools.ts).
 */
const SECTIONS: Record<string, { id: string; title: string; Component: React.ComponentType }> = {
  "life-insurance-needs": { id: "guardian-fund", title: "How much would a guardian need to raise your children?", Component: GuardianFund },
  "medicaid-savings-runway": { id: "look-back", title: "When does the 5-year Medicaid look-back start?", Component: MedicaidLookback },
};

/** Tools whose first question is the state; they accept ?state=XX (linked from the state guides). */
const STATE_AWARE: Record<string, React.ComponentType<{ initialState?: string }>> = {
  "probate-cost-estimator": ProbateCost,
  "state-death-tax-checker": DeathTax,
  "small-estate-checker": SmallEstate,
  "medicaid-savings-runway": MedicaidRunway,
  "who-inherits": WhoInherits,
  "probate-asset-sorter": AssetSorter,
  "inheritance-timeline": InheritanceTimeline,
};

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const t = TOOLS.find((x) => x.slug === slug);
  if (!t) return {};
  return { title: pageTitle(t.title), description: t.description, alternates: { canonical: `/tools/${t.slug}` } };
}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const t = TOOLS.find((x) => x.slug === slug);
  const Tool = COMPONENTS[slug];
  if (!t || !Tool) notFound();
  const section = SECTIONS[slug];
  return (
    <article>
      <PageHero
        compact
        crumbs={<Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/tools", label: "Tools" }, { label: t.title }]} />}
        kicker="Planning tool"
        path={`/tools/${t.slug}`}
        title={t.title}
      />
      <div className="answer"><strong>In short</strong>{t.answer}</div>
      {STATE_AWARE[slug] ? <StatePrefill tool={STATE_AWARE[slug]} /> : <Tool />}
      {section && (
        <section id={section.id} style={{ scrollMarginTop: 96 }}>
          <h2>{section.title}</h2>
          <section.Component />
        </section>
      )}
      <p className="notice">Estimates are for education only and are not legal, tax or financial advice.</p>
      {/* The consult sits right under the result, where the question "what now?" comes up, not after the FAQs. */}
      <BookCta
        from={`tool-${t.slug}`.slice(0, 60)}
        topic={TOOL_BOOKING[slug]?.topic}
        title={TOOL_BOOKING[slug]?.title ?? "Want to talk through your result?"}
        body={`Bring your result to ${CONSULT_PHRASE}. Answer a few optional questions, pick a time, and you will know what kind of plan fits and what it costs. No obligation.`}
        showPlanFinder={false}
      />
      <h2>Try next</h2>
      <ToolList items={relatedTools(slug, 4).map((x) => ({ href: `/tools/${x.slug}`, title: x.title, description: x.description, tag: "Calculator" }))} />
      <ShareBar path={`/tools/${t.slug}`} title={t.title} prompt="Send this tool to your spouse, sibling or parent" />
      <KitFaqs url={`/tools/${t.slug}`} topic={t.title} context={`${t.description} ${t.answer}`} categories={["Cost and process", "Getting started"]} />
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "WebApplication", name: t.title, description: t.description, url: abs(`/tools/${t.slug}`), applicationCategory: "FinanceApplication", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
          breadcrumbLd([{ name: "Home", path: "/" }, { name: "Tools", path: "/tools" }, { name: t.title, path: `/tools/${t.slug}` }]),
        ]}
      />
    </article>
  );
}
