import { Fragment } from "react";
import Link from "next/link";
import { Check, Info, X } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { ICON_MAP } from "@/components/visual-card";
import { topicFor } from "@/lib/visual-topic";
import { CallbackForm, EmailCapture } from "@/components/capture";
import { bookHref, topicForPath } from "@/lib/book";
import { Breadcrumbs, CardGrid, Cta, ReviewNote } from "@/components/ui";
import { CONSULT_CTA, CONSULT_PHRASE, firm } from "@/config/firm";
import type { MoneyPageData, Block } from "@/content/money-pages";
import { serviceBoardFor } from "@/config/life-game";
import { LifeGame } from "@/components/life-game";
import BookCta from "@/components/BookCta";
import { abs, ATTORNEY_ID, breadcrumbLd, howToLd, JsonLd, SITE_URL } from "@/lib/seo";

const TOKEN = /\[([^\]]+)\]\((\/[^)\s]*)\)|\*\*([^*]+)\*\*|(\[(?:Attorney|Flat fee|Firm|Company|Office|Bar number)[^\]]*\])/g;

/** Renders the small inline syntax used in page data: [text](/path) links and **bold**. An unfilled firm.ts value is highlighted. */
export function Rich({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    if (m[1] !== undefined) out.push(<Link key={i++} href={m[2]}>{m[1]}</Link>);
    else if (m[3] !== undefined) out.push(<strong key={i++}>{m[3]}</strong>);
    else out.push(<mark key={i++} className="todo">{m[4]}</mark>);
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** Plain text version of inline syntax, for structured data. */
export function plain(text: string): string {
  return text.replace(/\[([^\]]+)\]\(\/[^)\s]*\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");
}

/** FAQ block that renders inline links and emits FAQPage JSON-LD with the links stripped. */
export function RichFaqList({ faqs, title = "Common questions", openFirst = 0 }: { faqs: { q: string; a: string }[]; title?: string; /** How many of the first answers start open. */ openFirst?: number }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a) } })),
  };
  return (
    <section>
      <h2>{title}</h2>
      {faqs.map((f, i) => (
        <details className="faq" key={f.q} open={i < openFirst}>
          <summary>{f.q}</summary>
          <p><Rich text={f.a} /></p>
        </details>
      ))}
      <JsonLd data={ld} />
    </section>
  );
}

function BlockView({ b, negative }: { b: Block; negative?: boolean }) {
  if ("p" in b) return <p><Rich text={b.p} /></p>;
  if ("ul" in b) {
    const Mark = negative ? X : Check;
    return (
      <ul className={`check-grid${negative ? " is-negative" : ""}`}>
        {b.ul.map((x) => <li key={x}><span className="check-grid__mark" aria-hidden="true"><Mark size={16} strokeWidth={2.5} /></span><span><Rich text={x} /></span></li>)}
      </ul>
    );
  }
  if ("ol" in b) return <ol className="step-list">{b.ol.map((x) => <li key={x}><Rich text={x} /></li>)}</ol>;
  if ("note" in b) return <aside className="callout callout--icon"><Info size={20} aria-hidden="true" /><span><Rich text={b.note} /></span></aside>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{b.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {b.table.rows.map((r) => (
            <tr key={r[0]}>
              {r.map((c, i) => (i === 0 ? <th key={i} scope="row"><Rich text={c} /></th> : <td key={i}><Rich text={c} /></td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SectionView({ s, plain }: { s: MoneyPageData["sections"][number]; plain?: boolean }) {
  const t = topicFor(s.h);
  const Icon = ICON_MAP[t.icon] ?? ICON_MAP.FileText;
  const negative = /\b(not|cannot|can't|don't|doesn't|without|mistakes?)\b/i.test(s.h);
  return (
    <section id={s.id} className="mp-section">
      {plain ? <h2>{s.h}</h2> : <h2 className="h-icon">
        <span className={`icon-badge icon-badge--${t.tone}`} aria-hidden="true"><Icon size={22} /></span>
        {s.h}
      </h2>}
      {s.blocks.map((b, i) => <BlockView key={i} b={b} negative={negative} />)}
    </section>
  );
}

/**
 * `plain` is the calmer look from 2026-12-24 (Angad: make the site look less AI-made): no hero illustration,
 * no icon badges on headings, one main button. It is on for /wills first; other service pages follow once Angad
 * has seen the before and after.
 */
export function MoneyPage({ page, plain }: { page: MoneyPageData; plain?: boolean }) {
  const digits = firm.phone.replace(/\D/g, "");
  const callFirst = page.cta === "call";
  const crumbs = [{ name: "Home", path: "/" }, { name: page.crumb, path: page.path }];
  const ld: object[] = [
    breadcrumbLd(crumbs),
    page.schema === "contact"
      ? { "@context": "https://schema.org", "@type": "ContactPage", name: page.h1, url: abs(page.path) }
      : page.schema === "profile"
        ? {
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            name: page.h1,
            url: abs(page.path),
            // The attorney Person is defined once in the site-wide graph; reference it so there is one entity.
            mainEntity: { "@id": ATTORNEY_ID },
          }
        : {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: page.h1,
            description: page.description,
            url: abs(page.path),
            ...(page.serviceType ? { about: { "@type": "Service", serviceType: page.serviceType, provider: { "@type": "LegalService", name: firm.firmLegalName, url: SITE_URL } } } : {}),
          },
  ];
  const board = serviceBoardFor(page.path);
  if (page.steps) ld.push(howToLd({ name: page.h1, description: page.description, steps: page.steps }));

  const primary = callFirst ? (
    <a className="button" href={`tel:${digits}`}>Call {firm.phone}</a>
  ) : (
    <Link className="button" href={bookHref("service-page", topicForPath(page.path))}>{CONSULT_CTA}</Link>
  );
  const secondary = plain ? (
    callFirst ? (
      <Link className="plain-link" href={bookHref("service-page", topicForPath(page.path))}>or book {CONSULT_PHRASE}</Link>
    ) : (
      <a className="plain-link" href={`tel:${digits}`}>or call {firm.phone}</a>
    )
  ) : callFirst ? (
    <Link className="button secondary" href={bookHref("service-page", topicForPath(page.path))}>{CONSULT_CTA}</Link>
  ) : (
    <Link className="button secondary" href="/plan-finder">Find my plan in 2 minutes</Link>
  );

  return (
    <article className={plain ? "plain-page" : undefined}>
      <PageHero
        plain={plain}
        path={page.path}
        kicker={page.crumb}
        title={page.h1}
        lead={
          callFirst
            ? "If someone you love has just died, there is no rush to decide everything today. The steps are explained in order below, and you can talk it through with an attorney whenever you are ready."
            : plain ? (page.lead ?? page.description) : page.description
        }
        crumbs={<Breadcrumbs items={[{ href: "/", label: "Home" }, { label: page.crumb }]} />}
      >
        <p className="cta-row no-print">{primary}{secondary}</p>
        {!callFirst && !plain && <p className="consult-note no-print">Start with {CONSULT_PHRASE}. Tell us what is going on and leave knowing what your family needs.</p>}
      </PageHero>
      {plain ? (
        // Says who wrote it without announcing an unfinished review next to the booking ask. Swap for ReviewNote reviewed once the attorney signs off.
        <p className="meta">Written by our editorial team · Updated October 2026 · <Link href="/editorial-policy">How we write and review</Link></p>
      ) : (
        <ReviewNote reviewed={false} updated="October 2026" />
      )}
      <div className="answer">
        <strong>In short</strong>
        <Rich text={page.answer} />
      </div>
      {page.jump && (
        <p className="no-print">{page.jump.map((j, i) => <span key={j.id}>{i > 0 && " · "}<a href={`#${j.id}`}>{j.label}</a></span>)}</p>
      )}
      {page.urgent && (
        <aside className="callout">
          <strong>{page.urgent.title}</strong> <Rich text={page.urgent.body} /> <a href={`tel:${digits}`}>Call {firm.phone}</a>
        </aside>
      )}
      {page.sections.map((s, i) => (
        <Fragment key={s.h}>
          <SectionView s={s} plain={plain} />
          {/* Half-way prompt, so a reader convinced by the first sections does not have to scroll to the end. */}
          {i === 1 && page.sections.length > 3 && <BookCta layout="inline" from="service-page-mid" topic={topicForPath(page.path)} />}
        </Fragment>
      ))}
      {board && (
        <section className="lgame-section" aria-labelledby="what-if-game">
          <p className="kicker">The what-if game</p>
          <h2 id="what-if-game">What happens if this waits?</h2>
          <p>Move along the board. At each what-if, plan for it or put it off, and see what usually happens.</p>
          <LifeGame squares={board} bookHref="/book?from=life-game" phone={firm.phone} senior={callFirst} id="game-service" />
        </section>
      )}
      {page.callbackForm && (
        <section id="call-back">
          <h2>Talk to us about this</h2>
          <p>Call {firm.phone}, or leave your number and the intake team will call you back. Our stated response time: {firm.responseTime}. They are not lawyers and do not give legal advice.</p>
          <CallbackForm interest={page.callbackForm} />
        </section>
      )}
      <RichFaqList faqs={page.faqs} />
      {page.emailCapture && (
        <EmailCapture kind="magnet" interest={page.emailCapture.interest} title={page.emailCapture.title} body={page.emailCapture.body} />
      )}
      <Cta
        from="service-page-end"
        topic={topicForPath(page.path)}
        title={page.ctaTitle}
        body={page.ctaBody}
      />
      <section>
        <h2>Keep reading</h2>
        <CardGrid items={page.related.map((r) => ({ href: r.href, title: r.title, tag: r.kind }))} />
      </section>
      <p className="notice">
        Attorney advertising. This page is general information, not legal advice. Reading it or contacting us does not create an
        attorney-client relationship; that begins only when an attorney signs a written engagement agreement with you. Laws differ by
        state and change over time, so check how they apply to your situation before you act.
      </p>
      <JsonLd data={ld} />
    </article>
  );
}
