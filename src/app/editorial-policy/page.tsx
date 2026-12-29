import type { Metadata } from "next";
import Link from "next/link";
import { firm } from "@/config/firm";
import { PageHeader } from "@/components/ui";

/** The site names no attorney while firm.publishAttorneyName is off. */
const REVIEWER = firm.publishAttorneyName ? firm.attorneyName : "The reviewing attorney";

export const metadata: Metadata = {
  title: "How we write and review our content",
  description: "Who writes our estate planning content, how an attorney reviews it, and how we keep it current.",
  alternates: { canonical: "/editorial-policy" },
};

export default function EditorialPolicy() {
  return (
    <>
      <PageHeader kicker="How we write" art="SpotDocumentsSigned" title="Editorial and review policy" lead="Every page on this site is meant to be accurate, specific and useful to a family deciding what to do." />
      <h2>Who writes it</h2>
      <p>Our content starts from recorded answers {firm.publishAttorneyName ? firm.attorneyName : "our reviewing attorney"} gave to the questions clients ask most. Editors turn those answers into articles in plain English. Software, including AI writing tools, may help with research, drafting and formatting. Nothing is marked reviewed until the attorney has checked and approved it; the <Link href="/editorial-policy/review-log">content review log</Link> shows each step and the status of every page.</p>
      <div className="table-wrap">
        <table>
          <caption>How a page moves from draft to reviewed</caption>
          <thead>
            <tr><th scope="col">Step</th><th scope="col">Who</th><th scope="col">What the page shows</th></tr>
          </thead>
          <tbody>
            <tr><td>1. Research and draft</td><td>Editors, with software help</td><td>&quot;Written by our editorial team&quot; (not yet reviewed)</td></tr>
            <tr><td>2. Legal check</td><td>{REVIEWER}</td><td>&quot;Written by our editorial team&quot; (not yet reviewed)</td></tr>
            <tr><td>3. Approved</td><td>{REVIEWER}</td><td>&quot;Reviewed by an estate planning attorney in our network&quot;, with the review date</td></tr>
            <tr><td>4. Yearly re-check</td><td>Editors and {firm.publishAttorneyName ? firm.attorneyName : "the reviewing attorney"}</td><td>New &quot;Updated&quot; date</td></tr>
          </tbody>
        </table>
      </div>
      <h2>Who reviews it</h2>
      <p>Pages are reviewed by {firm.publishAttorneyName ? `${firm.attorneyName}, ${firm.attorneyTitle.toLowerCase()}` : firm.attorneyPublicLabel}. Not every page has been reviewed yet. A page that has been reviewed says &quot;Reviewed by an estate planning attorney in our network&quot; with the date. A page that only says &quot;Written by our editorial team&quot; has not been reviewed yet, so treat it as general background and check your own situation with an attorney.</p>
      <h2>Keeping it current</h2>
      <p>Pages that cite dollar figures or deadlines are re-checked every January and whenever the law changes. Each page shows the date it was last updated.</p>
      <h2>What this content is not</h2>
      <p>It is general education, not legal advice. Laws differ by state, and the right plan depends on your family. Reading this site does not create an attorney-client relationship.</p>
      <h2>Corrections</h2>
      <p>If you spot an error, call {firm.phone}. We correct mistakes promptly and note significant corrections on the page.</p>
    </>
  );
}
