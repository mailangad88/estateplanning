"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EmailCapture, track } from "@/components/capture";
import { CONSULT_CTA } from "@/config/firm";
import { bookHref } from "@/lib/book";
import { TODI_FACTS, TODI_REQUIREMENTS, checkTodi, todiReady, type TodiAnswers } from "@/lib/tools/todi";

const SLUG = "illinois-todi-checker";

function Choice<T extends string>({ legend, help, value, options, onChange }: { legend: string; help?: string; value: T | ""; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset className="question">
      <legend>{legend}</legend>
      {help && <p className="notice" style={{ marginTop: 0 }}>{help}</p>}
      {options.map((o) => (
        <label className="check" key={o.value}>
          <input type="radio" name={legend} checked={value === o.value} onChange={() => onChange(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

const STATUS_LABEL: Record<string, string> = {
  "could-fit": "Could fit",
  covered: "May already be covered",
  check: "Check it",
  "fix-now": "Fix this now",
  "wrong-tool": "Different tool needed",
  "later-death": "Covers the second death",
};

export default function Todi() {
  const [a, setA] = useState<TodiAnswers>({ place: "", title: "", existing: "", who: "", spouseLeftOut: false, mortgage: false, otherProbateAssets: false });
  const started = useRef(false);
  const completed = useRef(false);
  const set = <K extends keyof TodiAnswers>(k: K, v: TodiAnswers[K]) => {
    if (!started.current) { started.current = true; track("tool_start", { tool_id: SLUG }); }
    setA((x) => ({ ...x, [k]: v }));
  };
  const ready = todiReady(a);
  const r = ready ? checkTodi(a) : null;
  useEffect(() => {
    if (ready && !completed.current) { completed.current = true; track("tool_complete", { tool_id: SLUG }); }
  }, [ready]);

  return (
    <>
      <div className="tool">
        <Choice legend="1. Where is the property?" value={a.place} onChange={(v) => set("place", v)} options={[
          { value: "il", label: "Illinois" },
          { value: "both", label: "Illinois and another state" },
          { value: "other", label: "Only in another state" },
        ]} />
        <Choice legend="2. How is the deed titled today?" help="Your closing papers or the county recorder's site will show it." value={a.title} onChange={(v) => set("title", v)} options={[
          { value: "alone", label: "In my name alone" },
          { value: "joint-spouse", label: "Jointly with my spouse" },
          { value: "joint-other", label: "Jointly with someone else" },
          { value: "trust", label: "In my living trust" },
          { value: "land-trust", label: "In an Illinois land trust (a bank or trust company is trustee)" },
          { value: "unsure", label: "I'm not sure" },
        ]} />
        <Choice legend="3. Have you already signed a transfer on death instrument for it?" value={a.existing} onChange={(v) => set("existing", v)} options={[
          { value: "none", label: "No" },
          { value: "signed-not-recorded", label: "Signed, but I don't think it was recorded" },
          { value: "recorded", label: "Yes, and it was recorded with the county" },
          { value: "unsure", label: "I'm not sure" },
        ]} />
        <Choice legend="4. Who would you want to receive it?" value={a.who} onChange={(v) => set("who", v)} options={[
          { value: "one-adult", label: "One adult, such as a spouse or grown child" },
          { value: "several-adults", label: "Several adults, such as my children" },
          { value: "minor", label: "A child under 18" },
          { value: "disability", label: "Someone who receives disability benefits" },
          { value: "trust", label: "A trust" },
        ]} />
        <fieldset className="question">
          <legend>5. Any of these? (tick all that apply)</legend>
          <label className="check"><input type="checkbox" checked={a.spouseLeftOut} onChange={(e) => set("spouseLeftOut", e.target.checked)} /><span>I&apos;m married and leaving it to someone other than my spouse</span></label>
          <label className="check"><input type="checkbox" checked={a.mortgage} onChange={(e) => set("mortgage", e.target.checked)} /><span>There is a mortgage or home equity loan on it</span></label>
          <label className="check"><input type="checkbox" checked={a.otherProbateAssets} onChange={(e) => set("otherProbateAssets", e.target.checked)} /><span>I also have accounts in my name alone with no beneficiary named</span></label>
        </fieldset>

        {!r && <p className="notice">Answer questions 1 to 4 to see your result.</p>}
        {r && (
          <div className="result" aria-live="polite">
            <p className="notice" style={{ margin: 0 }}><strong>{STATUS_LABEL[r.verdict]}</strong></p>
            <p className="big">{r.headline}</p>
            <p>{r.summary}</p>
            {r.flags.length > 0 && (
              <>
                <h3>Worth raising with an attorney</h3>
                <ul>{r.flags.map((f) => <li key={f}>{f}</li>)}</ul>
              </>
            )}
            {r.urgent && (
              <p><strong>This is worth a call soon.</strong> <Link href={bookHref(`tool-${SLUG}-urgent`, "trust")}>{CONSULT_CTA}</Link>.</p>
            )}
          </div>
        )}
      </div>

      <h2>How an Illinois TODI has to be done</h2>
      <ol>{TODI_REQUIREMENTS.map((x) => <li key={x}>{x}</li>)}</ol>
      <h3>Good to know</h3>
      <ul>{TODI_FACTS.map((x) => <li key={x}>{x}</li>)}</ul>
      <p className="notice">Source: Illinois Real Property Transfer on Death Instrument Act, 755 ILCS 27, as amended effective January 1, 2022. Checked December 2026.</p>

      {r && (
        <EmailCapture
          kind="report"
          interest={`tool:${SLUG}`}
          title="Email me this result and the TODI signing checklist"
          body="Your result, the four signing and recording steps, and the questions to ask before you record anything."
          details={{ verdict: r.verdict, flags: r.flags.length }}
        />
      )}
    </>
  );
}
