import type { Metadata } from "next";
import Link from "next/link";
import { CONSULT_PHRASE, CONSULT_WITH, consult, firm, LAUNCH_STATE, servedStates, SITE_DISCLAIMER, SERVED_AND, SERVED_OR } from "@/config/firm";
import { RichFaqList } from "@/components/money-page";
import { Breadcrumbs } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { abs, breadcrumbLd, JsonLd, pageTitle } from "@/lib/seo";
import BookFlow from "./BookFlow";
import { PhotoSlot } from "@/components/photo-slot";

export const metadata: Metadata = {
  title: pageTitle(`Book a free ${consult.minutes}-minute estate planning consultation`),
  description: `Book ${CONSULT_PHRASE} in ${SERVED_OR}. Talk through a will, trust, power of attorney or settling an estate, and find out what your family needs. No cost, no obligation.`,
  alternates: { canonical: "/book" },
};

const STEPS = [
  { title: "You tell us what is going on", body: "Your family, what you own, and what worries you. No documents needed. The quick questions above help us prepare." },
  { title: "We work out what you need", body: "In plain English, including when a simpler plan is enough." },
  { title: "You decide the next step", body: "If you want help, you get a flat-fee quote in writing. You do not have to decide on the call." },
];

const FAQS = [
  { q: "How long is it, and does it cost anything?", a: `It is ${CONSULT_PHRASE}, by phone or video. There is no cost and no obligation. If more time is needed, we set up a second meeting and tell you about any fee first.` },
  { q: "Do I have to sign up for anything on the call?", a: "No. You can take the quote home, think it over, and come back when you are ready." },
  { q: "What happens on the first call?", a: `You talk ${CONSULT_WITH} about your family, what you own and what worries you. You get answers to your questions and leave knowing what kind of plan fits. Package prices are on our [pricing page](/pricing) if you want to see them first.` },
  { q: "Who will I talk to?", a: consult.withName ? `${consult.withName}, an estate planning attorney licensed in ${SERVED_OR}. If your situation needs a different kind of lawyer, we say so and point you to one.` : `An estate planning attorney in our network who is licensed in ${SERVED_OR} and fits what you need.` },
  { q: "Why the quick questions before the calendar?", a: "They take about 20 seconds and let us read up on your situation before the call, so the 15 minutes go to your questions instead of background. Every question can be skipped." },
  { q: "Who runs this site?", a: `${firm.brandName} is run by ${firm.firmLegalName}. We match you with an appropriate estate planning attorney, and that attorney gives the legal advice.` },
  { q: "What if I just want to learn first?", a: "Try the [plan finder](/plan-finder), the [will or trust comparison](/tools/will-or-trust) or our [free guides](/guides). Booking is there when you want it." },
  { q: "Is what I say on the call confidential?", a: `Please do not share account numbers or Social Security numbers. Booking a consult does not by itself create an attorney-client relationship; that starts when you and the attorney sign an engagement agreement. What you tell an attorney while seeking legal help is generally kept confidential under Rule 1.18 of the ${SERVED_AND} Rules of Professional Conduct.` },
];

export default function BookPage() {
  const served = servedStates();
  const defaultState = served.includes(LAUNCH_STATE.abbr) ? LAUNCH_STATE.abbr : "";
  const digits = firm.phone.replace(/\D/g, "");
  // Without a calendar the flow ends in a call-back form, so the page must not promise "pick a time".
  const hasCalendar = Boolean(firm.calcomLink || firm.schedulerUrl);
  return (
    <div className="plain-page">
      <PageHero
        crumbs={<Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Book a consult" }]} />}
        kicker={consult.free ? `Free ${consult.minutes}-minute consult` : "Book a consult"}
        path="/book"
        plain
        title={hasCalendar ? `Book ${CONSULT_PHRASE}` : `Request ${CONSULT_PHRASE}`}
        lead={
          hasCalendar
            ? "Tap through a few quick questions, then pick a time that suits you."
            : "Tap through a few quick questions, then tell us the best time to reach you."
        }
      />

      <div className="book-layout">
        <div>
          <BookFlow servedStates={served} defaultState={defaultState} />
        </div>
        <aside aria-label="What to expect">
          {/* PHOTO SLOT: the attorney's photo, once it exists (src/config/photos.ts). Shows nothing until then. */}
          <PhotoSlot name="attorney" className="book-aside-photo" caption={consult.withName ? `${consult.withName} takes the free call.` : undefined} fallback={null} />
          <h2>The call at a glance</h2>
          <table className="glance">
            <tbody>
              <tr><th scope="row">Length</th><td>{consult.minutes} minutes</td></tr>
              <tr><th scope="row">Cost</th><td>{consult.free ? "Free, no obligation" : "Quoted when you book"}</td></tr>
              <tr><th scope="row">How</th><td>Phone or video</td></tr>
              <tr><th scope="row">Bring</th><td>Nothing. No documents needed.</td></tr>
              <tr><th scope="row">After</th><td>A flat-fee quote in writing, if you want help</td></tr>
            </tbody>
          </table>
          <h2>What happens on the call</h2>
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.title}><strong>{s.title}</strong><br />{s.body}</li>
            ))}
          </ol>
          <h2>Rather talk now?</h2>
          <p>
            Call <a href={`tel:${digits}`}>{firm.phone}</a> ({firm.officeHours}). If someone has just died or a family member is in the
            hospital, call and tell us that first.
          </p>
          <p>
            Prices first? See <Link href="/pricing">flat-fee packages</Link> and <Link href="/how-it-works">how it works</Link>.
          </p>
        </aside>
      </div>

      <RichFaqList faqs={FAQS} openFirst={2} />
      <p className="notice">
        Attorney advertising. {SITE_DISCLAIMER} Booking a call does not by itself create an attorney-client relationship.
      </p>
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Book a consult", path: "/book" }]), { "@context": "https://schema.org", "@type": "ContactPage", name: `Book ${CONSULT_PHRASE}`, url: abs("/book") }]} />
    </div>
  );
}
