import type { Metadata } from "next";
import { pageTitle } from "@/lib/seo";
import ShareBar from "@/components/ShareBar";
import { notFound } from "next/navigation";
import { Breadcrumbs, ReviewNote } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { MAGNET_FORMATS, getMagnet } from "@/lib/magnets";
import { getQuiz, getQuizzes, maxPoints } from "@/lib/quizzes";
import { breadcrumbLd, JsonLd } from "@/lib/seo";
import QuizRunner from "./QuizRunner";
import BookCta from "@/components/BookCta";
import ToolList from "@/components/tools/ToolList";
import { CONSULT_PHRASE } from "@/config/firm";
import { QUIZ_GROUP } from "@/config/tools";
import { KitAnswer, KitFaqs, TopicDiagram } from "@/components/page-kit";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getQuizzes().map((q) => ({ slug: q.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const q = getQuiz((await params).slug);
  if (!q) return {};
  return { title: pageTitle(q.title), description: q.description, alternates: { canonical: `/quizzes/${q.slug}` } };
}

export default async function QuizPage({ params }: Props) {
  const q = getQuiz((await params).slug);
  if (!q) notFound();
  const m = getMagnet(q.magnet);
  return (
    <article>
      <PageHero
        compact
        crumbs={<Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/quizzes", label: "Quizzes" }, { label: q.title }]} />}
        kicker="Quiz"
        path={`/quizzes/${q.slug}`}
        title={q.title}
        lead={q.promise}
      />
      <KitAnswer answer={q.description} label="What this quiz checks" />
      <QuizRunner
        quiz={{ slug: q.slug, kind: q.kind, questions: q.questions, bands: q.bands, max: maxPoints(q) }}
        magnet={m ? { slug: m.slug, title: m.title, format: m.format, formatLabel: MAGNET_FORMATS[m.format], tag: m.tag, sequence: m.sequence } : null}
      />
      <BookCta
        from={`quiz-${q.slug}`}
        topic={QUIZ_GROUP[q.slug] === "after-death" ? "probate" : QUIZ_GROUP[q.slug] === "parents" ? "parent" : undefined}
        title={QUIZ_GROUP[q.slug] === "after-death" ? "Settling an estate? Talk through the next steps" : "Want to talk through your result?"}
        body={`Bring your answers to ${CONSULT_PHRASE}. Answer a few optional questions, pick a time, and leave knowing what to do next. No obligation.`}
        showPlanFinder={false}
      />
      <TopicDiagram topic={`${q.title} ${q.slug} ${q.description}`} />
      <KitFaqs url={`/quizzes/${q.slug}`} topic={q.title.replace(/\b(quiz|check|readiness|iq)\b/gi, "")} context={q.description} categories={["Getting started"]} />
      <h2>More free checks</h2>
      <ToolList items={getQuizzes().filter((x) => x.slug !== q.slug).sort((a, b) => Number(QUIZ_GROUP[b.slug] === QUIZ_GROUP[q.slug]) - Number(QUIZ_GROUP[a.slug] === QUIZ_GROUP[q.slug])).slice(0, 4).map((x) => ({ href: `/quizzes/${x.slug}`, title: x.title, description: x.promise, tag: `Quiz · ${x.questions.length} questions` }))} />
      <ReviewNote reviewed={q.reviewed} updated={q.updated} />
      <p className="notice">General information, not legal advice. Laws differ by state.</p>
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Quizzes", path: "/quizzes" }, { name: q.title, path: `/quizzes/${q.slug}` }])]} />
      <ShareBar />
    </article>
  );
}
