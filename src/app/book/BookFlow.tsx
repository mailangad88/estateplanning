"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CalcomEmbed from "@/components/CalcomEmbed";
import { CallbackForm, track } from "@/components/capture";
import { firm, US_STATES } from "@/config/firm";
import { BOOK_QUALIFIERS, BOOK_TOPICS, bookingNotes, bookTopic, parseBookParams, type QualifierAnswers } from "@/lib/book";
import { isServedState } from "@/lib/planFinder";
import { stateName } from "@/config/compliance";

const listNames = (codes: string[]) => codes.map(stateName).join(" and ");
import { loadVisitor } from "@/lib/visitor";

/**
 * Free 15-minute consult booking. Optional taps (topic, then a few qualifying questions) come before the
 * calendar; every one can be skipped, and "Pick a time" opens the calendar whatever was answered. Out-of-state visitors are told before they book, not after.
 * Analytics carry placement and topic id only, never contact details.
 */
export default function BookFlow({ servedStates, defaultState }: { servedStates: string[]; defaultState: string }) {
  const [from, setFrom] = useState<string | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  const [state, setState] = useState(defaultState);
  const [booked, setBooked] = useState(false);
  // One served state (the Illinois launch): confirm it in a line instead of asking, so the calendar is the first thing to do.
  const single = servedStates.length === 1 ? servedStates[0] : null;
  const [changingState, setChangingState] = useState(false);
  const [wantCallback, setWantCallback] = useState(false);
  const [answers, setAnswers] = useState<QualifierAnswers>({});
  // The calendar re-renders when its notes change, so it opens once the questions are done or skipped.
  const [showTimes, setShowTimes] = useState(false);
  const answered = Object.keys(answers).length;

  useEffect(() => {
    const p = parseBookParams(window.location.search);
    setFrom(p.from);
    if (p.topic) setTopic(p.topic);
    const known = loadVisitor()?.contact.state;
    if (known) setState(known);
    track("book_view", { from: p.from ?? "direct" });
  }, []);

  const served = isServedState(state, servedStates);
  const t = bookTopic(topic);
  const digits = firm.phone.replace(/\D/g, "");
  const scheduler = firm.schedulerUrl && /^https:\/\//i.test(firm.schedulerUrl) ? firm.schedulerUrl : null;

  // No time that fits: a short call-back request keeps the visitor instead of losing them at the calendar.
  const callbackFallback = wantCallback ? (
    <CallbackForm interest={topic ? `book_${topic}` : "book"} />
  ) : (
    <p>
      No time that works?{" "}
      <button
        type="button"
        className="linklike"
        onClick={() => {
          setWantCallback(true);
          track("book_callback_open", { from: from ?? "direct" });
        }}
      >
        Ask for a call back instead
      </button>
    </p>
  );

  if (booked) {
    return (
      <section className="card" aria-live="polite">
        <h2 style={{ marginTop: 0 }}>You are booked</h2>
        <p>A confirmation is on its way to your email, with a link to change the time if you need to.</p>
        <h3>Get the most out of the call (optional)</h3>
        <ul>
          <li><Link href="/my-plan">Start your family plan organizer</Link>: list your people, what you own and the documents you already have. You can share it with the attorney before the call.</li>
          <li><Link href="/free/consult-prep-workbook">Print the consult prep workbook</Link> and jot down your questions.</li>
          <li>Have any existing will, trust or deed handy. Leave out account and Social Security numbers.</li>
        </ul>
      </section>
    );
  }

  return (
    <>
      {single && state === single && !changingState ? (
        <p className="book-state-line" id="book-state">
          Booking for <strong>{stateName(single)}</strong> residents.{" "}
          <button
            type="button"
            className="linklike"
            onClick={() => {
              setChangingState(true);
              track("book_state_change");
            }}
          >
            Live somewhere else?
          </button>
        </p>
      ) : (
      <section aria-labelledby="book-state">
        <h2 id="book-state">{single ? "Where do you live?" : "1. Where do you live?"}</h2>
        <label className="field" style={{ maxWidth: 320 }}>
          State
          <select
            value={state}
            onChange={(e) => {
              setState(e.target.value);
              track("book_state", { served: isServedState(e.target.value, servedStates) ? 1 : 0 });
            }}
          >
            <option value="" disabled>Choose a state</option>
            {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        {!served && state && (
          <p className="notice" role="status">
            Our attorney network covers {listNames(servedStates)} only right now, so we would not be able to match you after the call.{" "}
            <Link href="/not-in-your-state">Here is how to find a licensed estate planning attorney where you live.</Link>
          </p>
        )}
      </section>
      )}

      {served && (
        <>
          <section aria-labelledby="book-topic">
            <h2 id="book-topic">{single ? "1" : "2"}. What would you like to talk about? <span className="notice">(optional)</span></h2>
            <div className="inline-options" role="radiogroup" aria-labelledby="book-topic">
              {BOOK_TOPICS.map((o) => (
                <label className="option" key={o.id}>
                  <input
                    type="radio"
                    name="topic"
                    value={o.id}
                    checked={topic === o.id}
                    onChange={() => {
                      setTopic(o.id);
                      track("book_topic", { topic: o.id });
                    }}
                  />
                  <span>{o.label}</span>
                </label>
              ))}
            </div>
            {t?.urgent && (
              <p className="notice" role="status">
                We are sorry for your loss. If there is a deadline, a hearing or a home that needs securing, please call{" "}
                <a href={`tel:${digits}`}>{firm.phone}</a> so we can help sooner. Otherwise, {firm.calcomLink || scheduler ? "pick a time below" : "leave your details below"}.
              </p>
            )}
          </section>

          <section aria-labelledby="book-qualify" className="book-qualify">
            <h2 id="book-qualify">{single ? "2" : "3"}. A few quick questions <span className="notice">(about 20 seconds, skip any)</span></h2>
            <p className="notice">So the 15 minutes go to your questions, not background.</p>
            {BOOK_QUALIFIERS.map((q) => (
              <fieldset key={q.id} className="book-qualify__q">
                <legend>{q.question}</legend>
                <div className="inline-options">
                  {q.options.map((o) => (
                    <label className="option" key={o.id}>
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        value={o.id}
                        checked={answers[q.id] === o.id}
                        onChange={() => {
                          setAnswers((a) => ({ ...a, [q.id]: o.id }));
                          track("book_qualify", { q: q.id, a: o.id });
                        }}
                      />
                      <span>{o.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            {!showTimes && (
              <p className="cta-row">
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    setShowTimes(true);
                    track("book_qualify_done", { answered });
                    requestAnimationFrame(() => document.getElementById("book-time")?.scrollIntoView({ behavior: "smooth", block: "start" }));
                  }}
                >
                  {firm.calcomLink || scheduler ? "Next: pick a time" : "Next: where to call you"}
                </button>
                {answered === 0 && <span className="notice">You can skip these.</span>}
              </p>
            )}
          </section>

          {showTimes && (
          <section aria-labelledby="book-time">
            <h2 id="book-time">{single ? "3" : "4"}. {firm.calcomLink || scheduler ? "Pick a time" : "Where should we call you?"}</h2>
            {firm.calcomLink ? (
              <>
                <CalcomEmbed
                  link={firm.calcomLink}
                  notes={bookingNotes(topic, from, answers)}
                  metadata={{ from: from ?? "direct", topic: topic ?? "", ...Object.fromEntries(Object.entries(answers).map(([k, v]) => [`q_${k}`, v])) }}
                  onBooked={() => setBooked(true)}
                />
                <p className="notice">
                  Calendar not loading? <a href={`https://cal.com/${firm.calcomLink}`} target="_blank" rel="noopener noreferrer">Open the scheduling page in a new tab</a>, or call {firm.phone}.
                </p>
                {callbackFallback}
              </>
            ) : scheduler ? (
              <>
                <iframe className="scheduler" src={scheduler} title="Consult scheduling calendar" loading="lazy" style={{ width: "100%", minHeight: 680, border: 0 }} />
                <p className="notice">
                  Calendar not loading? <a href={scheduler} target="_blank" rel="noopener noreferrer">Open the scheduling page in a new tab</a>.
                </p>
                {callbackFallback}
              </>
            ) : (
              <>
                <p>
                  Leave your email, number and the best time to call. Our intake team will call to set up the consult with you
                  ({firm.officeHours}). Or call <a href={`tel:${digits}`}>{firm.phone}</a>.
                </p>
                <CallbackForm interest={topic ? `book_${topic}` : "book"} />
              </>
            )}
          </section>
          )}
        </>
      )}
    </>
  );
}
