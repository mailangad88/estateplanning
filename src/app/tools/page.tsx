import type { Metadata } from "next";
import Link from "next/link";
import { QUIZ_GROUP, TOOL_GROUPS, TOOLS } from "@/config/tools";
import { CardGrid, Cta, PageHeader } from "@/components/ui";
import { KitFaqs } from "@/components/page-kit";
import { getQuizzes } from "@/lib/quizzes";
import ToolList from "@/components/tools/ToolList";

export const metadata: Metadata = {
  title: "Free Illinois estate planning calculators, quizzes and tools",
  description: "Illinois estate tax, probate, who inherits without a will, transfer on death instruments, guardians and nursing home costs. Free, private, with answers right away.",
  alternates: { canonical: "/tools" },
};

/**
 * The tools hub, grouped by the job a visitor came to do (2026-12-24 tools audit) instead of one long
 * list of 17 cards. Quizzes sit next to the calculators for the same job.
 */
export default function ToolsIndex() {
  const quizzes = getQuizzes();
  return (
    <>
      <PageHeader kicker="Free tools" art="SpotCalendarReview" title="Free calculators, quizzes and tools" lead="Pick what you came to figure out. Everything runs privately in your browser, and nothing is sent to us unless you ask for a copy." />
      <nav aria-label="Jump to a group" className="pill-row" style={{ margin: "0 0 24px" }}>
        {TOOL_GROUPS.map((g) => (
          <a key={g.id} href={`#${g.id}`}>{g.title.replace(/\?$/, "")}</a>
        ))}
      </nav>
      {TOOL_GROUPS.map((g) => {
        const items = [
          ...TOOLS.filter((t) => t.group === g.id).map((t) => ({ href: `/tools/${t.slug}`, title: t.title, description: t.description, tag: "Calculator" })),
          ...quizzes.filter((q) => QUIZ_GROUP[q.slug] === g.id).map((q) => ({ href: `/quizzes/${q.slug}`, title: q.title, description: q.promise, tag: `Quiz · ${q.questions.length} questions` })),
        ];
        if (g.id === "start") items.push({ href: "/plan-finder", title: "Plan finder", description: "Tell us your situation and see what people like you usually put in place, and what to ask an attorney.", tag: "Guide" });
        return (
          <section key={g.id} id={g.id} style={{ scrollMarginTop: 96 }}>
            <h2>{g.title}</h2>
            <p className="lead">{g.lead}</p>
            {g.id === "start" ? (
              <CardGrid items={items} media="art" />
            ) : (
              <ToolList items={items} />
            )}
          </section>
        );
      })}
      <p>Prefer something to print? Browse the <Link href="/free">free resource library</Link> of checklists, worksheets and guides.</p>
      <Cta from="tools" title="Want an attorney to check your numbers?" />
      <KitFaqs url="/tools" topic="cost probate" context="calculator how much estate tax fees" categories={["Cost and process"]} title="Questions people ask about the numbers" />
    </>
  );
}
