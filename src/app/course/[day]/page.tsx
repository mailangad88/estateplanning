import type { Metadata } from "next";
import { pageTitle } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLessons } from "@/lib/content";
import { Breadcrumbs, Prose, ReviewNote } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { EmailCapture } from "@/components/capture";
import CtaBox from "@/components/CtaBox";
import { KitFaqs } from "@/components/page-kit";

type Props = { params: Promise<{ day: string }> };

export function generateStaticParams() {
  return getLessons().map((l) => ({ day: String(l.day) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { day } = await params;
  const l = getLessons().find((x) => String(x.day) === day);
  if (!l) return {};
  return { title: pageTitle(l.title), description: l.description, alternates: { canonical: `/course/${l.day}` } };
}

export default async function LessonPage({ params }: Props) {
  const { day } = await params;
  const lessons = getLessons();
  const l = lessons.find((x) => String(x.day) === day);
  if (!l) notFound();
  const next = lessons.find((x) => x.day === l.day + 1);
  return (
    <article>
      <PageHero
        compact
        crumbs={<Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/course", label: "7-day course" }, { label: `Day ${l.day}` }]} />}
        kicker={`7-day course · Day ${l.day}`}
        path={`/course/${l.day}`}
        title={l.title}
      >
        <ReviewNote reviewed={l.reviewed} updated={l.updated} />
      </PageHero>
      {l.task && <div className="answer"><strong>Today&apos;s task</strong>{l.task}</div>}
      <Prose html={l.html} />
      {next ? (
        <p><Link className="button" href={`/course/${next.day}`}>Next: {next.title}</Link></p>
      ) : (
        <p><Link className="button" href="/plan-finder">Book your consult</Link></p>
      )}
      <KitFaqs url={`/course/${l.day}`} topic={l.title} context={l.task ?? ""} categories={["Getting started"]} />
      <CtaBox from="course" />
      <EmailCapture kind="course" interest="7-day-course" title="Get the lessons by email instead" cta="Email me the course" success="You're in. Lesson 1 is on its way." />
    </article>
  );
}
