import { pageTitle } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import CtaBox from "@/components/CtaBox";
import JsonLd from "@/components/JsonLd";
import { PageHero } from "@/components/page-hero";
import { getClusterArticles, getClusters, getPillar, isClusterServed } from "@/lib/library";
import { breadcrumbSchema, graph, itemListSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: pageTitle("Estate planning guides: wills, trusts, probate and more"),
  description:
    "Plain-English estate planning guides from our attorneys: wills, living trusts, probate, powers of attorney, guardianship, taxes and planning for every life stage.",
  alternates: { canonical: "/learn" },
};

/** Guides listed per topic before the "Show all" fold. */
const SHOWN = 6;

export default function LearnHub() {
  const clusters = getClusters().filter((c) => getPillar(c.slug) && isClusterServed(c.slug));
  const crumbs = [
    { name: "Home", url: "/" },
    { name: "Learn", url: "/learn" },
  ];
  return (
    <div className="content">
      <JsonLd
        data={graph(
          breadcrumbSchema(crumbs),
          itemListSchema("Estate planning guides", clusters.map((c) => ({ name: c.pillarTitle, url: c.url }))),
        )}
      />
      <PageHero
        crumbs={<Breadcrumbs items={crumbs} />}
        kicker="Guides"
        path="/learn"
        title="Estate planning guides"
        lead={
          <>
            Clear answers to the questions families ask us most, organized by topic. Start with a guide below, or look
            up a term in the <Link href="/glossary">estate planning glossary</Link> or your{" "}
            <Link href="/estate-planning">state&apos;s rules</Link>, or <Link href="/search">search every guide</Link>.
          </>
        }
      />
      <table className="glance">
        <caption className="sr-only">Guides by topic</caption>
        <thead><tr><th scope="col">Topic</th><th scope="col">Guides</th></tr></thead>
        <tbody>
          {clusters.map((c) => (
            <tr key={c.slug}><th scope="row"><a href={`#h-${c.slug}`}>{c.name}</a></th><td>{getClusterArticles(c.slug).length}</td></tr>
          ))}
        </tbody>
      </table>
      <div className="hub-grid">
        {clusters.map((c) => {
          const pillar = getPillar(c.slug)!;
          const articles = getClusterArticles(c.slug);
          return (
            <section key={c.slug} className="card hub-card" aria-labelledby={`h-${c.slug}`}>
              <h2 id={`h-${c.slug}`}><Link href={c.url}>{c.name}</Link></h2>
              <p className="desc">{pillar.description}</p>
              <ul>
                {articles.slice(0, SHOWN).map((a) => (
                  <li key={a.url}><Link href={a.url}>{a.title}</Link></li>
                ))}
              </ul>
              {/* The rest stay in the page (and crawlable) but folded, so the hub is a page of topics, not a wall of links. */}
              {articles.length > SHOWN && (
                <details className="hub-card__more">
                  <summary>Show all {articles.length} {c.name.toLowerCase()} guides</summary>
                  <ul>
                    {articles.slice(SHOWN).map((a) => (
                      <li key={a.url}><Link href={a.url}>{a.title}</Link></li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          );
        })}
      </div>
      <CtaBox from="learn" />
    </div>
  );
}
