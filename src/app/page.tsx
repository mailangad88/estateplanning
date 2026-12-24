import type { Metadata } from "next";
import Link from "next/link";
import { CONSULT_CTA, CONSULT_WITH, consult, firm, packages } from "@/config/firm";
import { TOOLS } from "@/config/tools";
import { getFaqs } from "@/lib/content";
import { FaqList } from "@/components/ui";
import { EmailCapture } from "@/components/capture";
import { PhotoSlot } from "@/components/photo-slot";
import { fullLibrary, lifeBoard } from "@/config/life-game";
import { LifeGame } from "@/components/life-game";
import { Band, SectionHead } from "@/components/landing";

export const metadata: Metadata = {
  title: { absolute: `Estate planning attorney | ${firm.brandName}` },
  description: `Wills, living trusts and powers of attorney for families, prepared by an Illinois estate planning attorney in our network. Flat fees and a real person on the phone.`,
  alternates: { canonical: "/" },
};

const SITUATIONS = [
  { href: "/wills", title: "I have no will or plan at all", description: "What a will does, and what it cannot do." },
  { href: "/living-trusts", title: "I own a home and have kids", description: "Whether a living trust helps, and when it does not." },
  { href: "/estate-planning-for-parents", title: "My parent is aging and I am worried", description: "The documents that matter first, and how to start the talk." },
  { href: "/probate", title: "Someone I love just died and I am the executor or heir", description: "What to do first, and what has a deadline." },
  { href: "/learn/basics/when-to-update-your-estate-plan", title: "I have a plan but it is old", description: "When a plan is worth reviewing." },
  { href: "/pricing", title: "I just want to know what this costs", description: "Flat fees, shown before you sign." },
];

const DOCUMENTS = [
  { href: "/wills", title: "A will", description: "Who gets what, and who raises your kids." },
  { href: "/living-trusts", title: "A living trust", description: "Keeps your home out of probate court." },
  { href: "/power-of-attorney", title: "A power of attorney", description: "Someone you trust handles the money if you cannot." },
  { href: "/healthcare-directives", title: "Healthcare directives", description: "Your medical wishes, in writing." },
];

export default function Home() {
  const faqs = getFaqs().filter((f) => f.category === "Getting started" || f.category === "Cost and process").slice(0, 6);
  const heroTools = ["plan-readiness-assessment", "will-or-trust", "probate-cost-estimator"].map((s) => TOOLS.find((t) => t.slug === s)).filter((t) => t !== undefined);
  const digits = firm.phone.replace(/\D/g, "");
  return (
    <div className="plain-page">
      <Band className="hero-band" label="Introduction">
        <div className="hero-x">
          <div>
            <h1>Wills and trusts for Illinois families, at a flat fee.</h1>
            <p className="lead">
              Start with a free {consult.minutes}-minute phone or video call {CONSULT_WITH}, an Illinois estate planning attorney. Tell
              us about your family and what you own, and you will know which documents you need by the end of the call.
            </p>
            <p className="cta-row">
              <Link className="button large" href="/book?from=home-hero">{CONSULT_CTA}</Link>
              <a className="plain-link" href={`tel:${digits}`}>or call {firm.phone}</a>
            </p>
            <ul className="plain-facts">
              <li>One flat fee, quoted in writing before you pay anything</li>
              <li>Open {firm.officeHours.replace("Monday to Sunday", "every day")}</li>
              <li>Office in St. Charles, Illinois</li>
            </ul>
          </div>
          {/* PHOTO SLOT: the attorney's photo goes here once it exists (src/config/photos.ts). */}
          <PhotoSlot
            name="attorney"
            className="hero-photo"
            caption={consult.withName ? `${consult.withName}, who takes the free call` : undefined}
            fallback={
              <div className="call-card">
                <p className="call-card__label">On the free call</p>
                <ol>
                  <li>You describe your family, your home and accounts, and what worries you.</li>
                  <li>You hear which documents fit, and when a simple will is enough.</li>
                  <li>If you want help, you get a flat-fee quote in writing. Nothing to sign on the call.</li>
                </ol>
                <p className="call-card__foot">{consult.minutes} minutes · phone or video · no cost</p>
              </div>
            }
          />
        </div>
      </Band>

      <Band label="Where people start">
        <SectionHead title="What brings you here?" />
        <ul className="plain-rows">
          {SITUATIONS.map((s) => (
            <li key={s.href}>
              <Link href={s.href}><strong>{s.title}</strong><span>{s.description}</span></Link>
            </li>
          ))}
        </ul>
        <p className="band-foot">
          Other situations: <Link href="/estate-planning-for">young families, retirees, business owners, special needs</Link>.
        </p>
      </Band>

      <Band tone="sand" label="How it works">
        <div className="split">
          <div>
            <SectionHead title="How it works" />
            <ol className="plain-steps">
              <li><strong>Book the free call.</strong> Pick a time and answer a few short questions, or just phone us.</li>
              <li><strong>Talk it through {CONSULT_WITH}.</strong> {consult.minutes} minutes on your family and what you own.</li>
              <li><strong>Get a written quote.</strong> One flat fee for the plan that fits. You decide later, not on the call.</li>
              <li><strong>Sign your documents.</strong> We walk you through signing and what to do with the originals.</li>
            </ol>
            <p><Link href="/how-it-works">More on what happens on the call</Link></p>
          </div>
          {/* PHOTO SLOT: the office or St. Charles (src/config/photos.ts). */}
          <PhotoSlot
            name="office"
            fallback={
              <div className="plain-aside">
                <h3>Where we are</h3>
                <p>{firm.officeAddress.replace("St Charles", "St. Charles")}</p>
                <p>Most first calls happen by phone or video, so you do not need to come in.</p>
                <p><a href={`tel:${digits}`}>{firm.phone}</a><br />{firm.officeHours}</p>
              </div>
            }
          />
        </div>
      </Band>

      <Band label="What a plan includes">
        <SectionHead title="Four documents do most of the work" />
        <ul className="plain-cols">
          {DOCUMENTS.map((d) => (
            <li key={d.href}><Link href={d.href}>{d.title}</Link><p>{d.description}</p></li>
          ))}
        </ul>
        <p className="band-foot">
          Helping after a death instead? See <Link href="/probate">probate</Link> and <Link href="/trust-administration">trust administration</Link>.
        </p>
      </Band>

      <Band tone="sand" label="The life game" className="lgame-band">
        <SectionHead
          title="What could go wrong if your plan waits?"
          lead="Seven stages of life, one what-if at each. Choose to plan for it or put it off, and see what usually happens."
        />
        <LifeGame squares={lifeBoard()} bookHref="/book?from=life-game" phone={firm.phone} next={{ label: "Find the right plan in two minutes", href: "/plan-finder" }} library={fullLibrary()} id="game-life" />
      </Band>

      <Band label="Pricing">
        <SectionHead
          title="Flat fees, in writing before you pay"
          lead={<>Most families fit one of these packages. The free call {CONSULT_WITH} tells you which one, or whether you need something simpler. <Link href="/pricing">Full pricing</Link>.</>}
        />
        <div className="tier-grid">
          {packages.map((p) => (
            <div key={p.name} className="tier">
              <h3>{p.name}</h3>
              <p>{p.for}</p>
              <ul>
                {p.includes.slice(0, 4).map((i) => <li key={i}>{i}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <p className="cta-row" style={{ marginTop: 28 }}>
          <Link className="button" href="/book?from=home-plans">{CONSULT_CTA}</Link>
        </p>
      </Band>

      <Band tone="sand" label="Free tools">
        <SectionHead title="Not ready to talk yet?" lead="These free tools will tell you plainly when you do not need a lawyer." />
        <ul className="plain-cols plain-cols--3">
          {heroTools.map((t) => (
            <li key={t.slug}><Link href={`/tools/${t.slug}`}>{t.title}</Link><p>{t.description}</p></li>
          ))}
        </ul>
        <p className="band-foot">
          <Link href="/tools">All free tools</Link> · <Link href="/free">Worksheets and kits</Link> · <Link href="/guides">Guides</Link> · <Link href="/videos">Videos</Link> · <Link href="/learn">The full library</Link>
        </p>
        <EmailCapture
          kind="course"
          interest="7-day-course"
          title="Free course: your estate plan in 7 days"
          body="One short lesson and one small task a day, so you walk into a consult ready."
          cta="Start the free course"
          success="You're in. Lesson 1 is on its way."
        />
      </Band>

      <Band label="Common questions" className="home-faq">
        <FaqList faqs={faqs} />
      </Band>
      {/* Client reviews go here once real clients leave them. Never use invented testimonials. */}
    </div>
  );
}
