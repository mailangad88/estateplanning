import type { Metadata } from "next";
import { pageTitle, metaDescription } from "@/lib/seo";
import ShareBar from "@/components/ShareBar";
import Link from "next/link";
import { notFound } from "next/navigation";
import MagnetOptIn from "@/components/MagnetOptIn";
import { Breadcrumbs, CardGrid, ReviewNote } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { MAGNET_CATEGORIES, MAGNET_FORMATS, getMagnet, getMagnets, translationsOf } from "@/lib/magnets";
import { resolveSlug } from "@/lib/links";
import { breadcrumbLd, JsonLd } from "@/lib/seo";
import { ResourceCover } from "@/components/visuals/covers/ResourceCover";
import { coverPropsFromMagnet } from "@/components/visuals/covers/fromMeta";
import { diagramRegistry } from "@/components/visuals/diagrams/registry";
import { extrasFor } from "@/config/magnet-extras";
import { TOOLS } from "@/config/tools";
import { getQuiz } from "@/lib/quizzes";
import { getDecision, decisionPath } from "@/config/decisions";
import CtaBox from "@/components/CtaBox";
import { KitAnswer, KitFaqs } from "@/components/page-kit";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getMagnets().map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = getMagnet((await params).slug);
  if (!m) return {};
  const title = `${m.title} (free ${MAGNET_FORMATS[m.format].toLowerCase()})`;
  return { title: pageTitle(title), description: metaDescription(m.description), alternates: { canonical: `/free/${m.slug}` }, openGraph: { title, description: m.description } };
}

export default async function MagnetLanding({ params }: Props) {
  const m = getMagnet((await params).slug);
  if (!m) notFound();
  const formatLabel = MAGNET_FORMATS[m.format];
  const related = m.related
    .map((r) => resolveSlug(r.split("/").pop() ?? r))
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .slice(0, 4);
  // The next four resources in the same category, wrapping around, so every resource is linked from its
  // neighbours (a fixed "first three" left most of the library with almost no inbound links).
  const peers = getMagnets().filter((x) => x.category === m.category && x.lang === m.lang);
  const at = peers.findIndex((x) => x.slug === m.slug);
  const more = Array.from({ length: Math.min(4, peers.length - 1) }, (_, i) => peers[(at + 1 + i) % peers.length]);
  const inside = m.format === "email-course" ? m.lessons.map((l) => `Day ${l.day}: ${l.subject}`) : m.headings.map((h) => h.text).filter((t) => !/^(When to talk to an attorney|Next step|Sources|Cuándo hablar con un abogado|Siguiente paso|Fuentes)$/i.test(t));
  const cover = coverPropsFromMagnet(m);
  const es = m.lang === "es";
  const alternates = translationsOf(m);
  const extras = extrasFor(m.category);
  const diagram = diagramRegistry.find((d) => d.name === (m.diagram ?? extras.diagram));
  const Diagram = diagram?.component;
  const tryIt = es
    ? []
    : [
        ...extras.tools.flatMap((slug) => {
          const t = TOOLS.find((x) => x.slug === slug);
          return t ? [{ href: `/tools/${t.slug}`, title: t.title, description: t.description, tag: "Free tool" }] : [];
        }),
        ...extras.quizzes.flatMap((slug) => {
          const q = getQuiz(slug);
          return q ? [{ href: `/quizzes/${q.slug}`, title: q.title, description: q.description, tag: "Quiz" }] : [];
        }),
        ...extras.decide.flatMap((slug) => {
          const d = getDecision(slug);
          return d ? [{ href: decisionPath(d.slug), title: d.title, tag: "Visual guide" }] : [];
        }),
      ].slice(0, 4);
  const summary = { lang: m.lang, slug: m.slug, title: m.title, format: m.format, formatLabel, tag: m.tag, sequence: m.sequence };

  return (
    <article className="magnet-landing" lang={m.lang}>
      <PageHero
        compact
        crumbs={<Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/free", label: "Free resources" }, { label: m.title }]} />}
        kicker={`Free ${formatLabel.toLowerCase()} · ${MAGNET_CATEGORIES[m.category] ?? m.category}`}
        path={`/free/${m.slug}`}
        title={m.title}
        lead={m.promise}
      />
      {alternates.map((a) => (
        <p key={a.slug} className="meta">
          <Link href={`/free/${a.slug}`} hrefLang={a.lang} lang={a.lang}>{a.lang === "es" ? "También disponible en español" : "Also available in English"}</Link>
        </p>
      ))}
      {!es && m.description && m.description !== m.promise && <KitAnswer answer={m.description} label="In short" />}
      <div className="magnet-landing__grid">
        <div>
          <div className="magnet-cover" aria-hidden="true"><ResourceCover {...cover} bare /></div>
          {m.benefits.length > 0 && (
            <ul className="benefits">
              {m.benefits.map((b) => <li key={b}>{b}</li>)}
            </ul>
          )}
          <p className="meta">
            {m.audience && <>For: {m.audience} · </>}
            {m.format === "email-course" ? "5 short emails" : `About ${m.pages} printed pages`} · Free
          </p>
          <div className="card">
            <strong>{m.format === "email-course" ? "The lessons" : es ? "Qué incluye" : "What's inside"}</strong>
            <ol className="inside">{inside.map((t) => <li key={t}>{t}</li>)}</ol>
          </div>
        </div>
        <MagnetOptIn magnet={summary} />
      </div>
      {m.answers.length > 0 && (
        <section className="magnet-answers">
          <h2>{es ? "Preguntas que responde" : "Questions this answers"}</h2>
          <ul className="magnet-answers__list">{m.answers.map((q) => <li key={q}>{q}</li>)}</ul>
        </section>
      )}
      {Diagram && (
        <section className="magnet-diagram">
          <h2>{es ? "De un vistazo" : "At a glance"}</h2>
          <Diagram />
        </section>
      )}
      {tryIt.length > 0 && (
        <section>
          <h2>Try it yourself</h2>
          <CardGrid items={tryIt} />
        </section>
      )}
      {!es && <KitFaqs url={`/free/${m.slug}`} topic={m.title} context={`${m.answers.join(" ")} ${m.category}`} categories={["Getting started"]} />}
      {!es && <CtaBox from="free-resource" />}
      <ReviewNote reviewed={m.reviewed} updated={m.updated} />
      {related.length > 0 && (
        <section>
          <h2>Read more on this topic</h2>
          <CardGrid items={related.map((r) => ({ href: r.href, title: r.title, tag: r.kind }))} />
        </section>
      )}
      {more.length > 0 && (
        <section>
          <h2>More free resources</h2>
          <CardGrid items={more.map((x) => ({ href: `/free/${x.slug}`, title: x.title, description: x.promise, tag: MAGNET_FORMATS[x.format] }))} />
        </section>
      )}
      <p className="notice">General information, not legal advice. Laws differ by state. Attorney advertising.</p>
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Free resources", path: "/free" }, { name: m.title, path: `/free/${m.slug}` }])]} />
      <ShareBar />
    </article>
  );
}
