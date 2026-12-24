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
  const [step, setStep] = useState(0);
  // A topic set by the page that sent the visitor is not asked again.
  const [topicPreset, setTopicPreset] = useState(false);

  useEffect(() => {
    const p = parseBookParams(window.location.search);
    setFrom(p.from);
    if (p.topic) {
      setTopic(p.topic);
      setTopicPreset(true);
    }
    const known = loadVisitor()?.contact.state;
    if (known) setState(known);
    track("book_view", { from: p.from ?? "direct" });
  }, []);

  const served = isServedState(state, servedStates);
  const t = bookTopic(topic);
  const digits = firm.phone.replace(/\D/g, "");
  const scheduler = firm.schedulerUrl && /^https:\/\//i.test(firm.schedulerUrl) ? firm.schedulerUrl : null;

  // One question at a time: the topic (unless the sending page set it), then the qualifiers.
  const questions = [
    ...(topicPreset ? [] : [{ id: "topic", question: "What would you like to talk about?", options: BOOK_TOPICS.map((o) => ({ id: o.id, label: o.label })), value: topic }]),
    ...BOOK_QUALIFIERS.map((q) => ({ id: q.id, question: q.question, options: q.options.map((o) => ({ id: o.id, label: o.label })), value: answers[q.id] ?? null })),
  ];
  const current = questions[Math.min(step, questions.length - 1)];

  function finish(justAnswered = 0) {
    setShowTimes(true);
    track("book_qualify_done", { answered: answered + justAnswered });
    requestAnimationFrame(() => document.getElementById("book-time")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }
  function advance(justAnswered = 0) {
    if (step + 1 >= questions.length) finish(justAnswered);
    else {
      setStep(step + 1);
      requestAnimationFrame(() => document.getElementById("book-q")?.focus({ preventScroll: true }));
    }
  }
  function pick(id: string) {
    if (current.id === "topic") {
      setTopic(id);
      track("book_topic", { topic: id });
      // Someone has died: keep the call-us note on screen instead of moving on at once.
      if (bookTopic(id)?.urgent) return;
    } else {
      const isNew = !answers[current.id];
      setAnswers((a) => ({ ...a, [current.id]: id }));
      track("book_qualify", { q: current.id, a: id });
      advance(isNew ? 1 : 0);
      return;
    }
    advance();
  }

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
        <h2 id="book-state">Where do you live?</h2>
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
          {!showTimes ? (
            <section aria-labelledby="book-q" className="book-qualify book-stepper">
              <p className="book-stepper__meta">
                <span>Question {step + 1} of {questions.length}</span>
                <span className="notice"> · about 20 seconds, every question is optional</span>
              </p>
              <div className="book-stepper__bar" aria-hidden="true"><span style={{ width: `${(step / questions.length) * 100}%` }} /></div>
              <h2 id="book-q" tabIndex={-1}>{current.question}</h2>
              <div className="book-stepper__options" role="group" aria-labelledby="book-q">
                {current.options.map((o) => (
                  <button
                    type="button"
                    key={o.id}
                    className={`book-stepper__option${current.value === o.id ? " is-picked" : ""}`}
                    aria-pressed={current.value === o.id}
                    onClick={() => pick(o.id)}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
              {current.id === "topic" && t?.urgent && (
                <p className="notice" role="status">
                  We are sorry for your loss. If there is a deadline, a hearing or a home that needs securing, please call{" "}
                  <a href={`tel:${digits}`}>{firm.phone}</a> so we can help sooner.
                </p>
              )}
              <p className="book-stepper__nav">
                {step > 0 && (
                  <button type="button" className="linklike" onClick={() => setStep((n) => n - 1)}>Back</button>
                )}
                <button type="button" className="linklike" onClick={() => advance()}>{current.value ? "Next" : "Skip this one"}</button>
                <button type="button" className="button secondary" onClick={() => finish()}>
                  {firm.calcomLink || scheduler ? "Skip to the calendar" : "Skip to call-back details"}
                </button>
              </p>
            </section>
          ) : (
            <p className="book-stepper__done">
              {answered > 0 || topic ? "Thanks, that helps us prepare. " : ""}
              <button type="button" className="linklike" onClick={() => { setShowTimes(false); setStep(0); }}>
                {answered > 0 || topic ? "Change answers" : "Answer a few quick questions first"}
              </button>
            </p>
          )}

          {showTimes && (
          <section aria-labelledby="book-time">
            <h2 id="book-time">{firm.calcomLink || scheduler ? "Pick a time" : "Where should we call you?"}</h2>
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
