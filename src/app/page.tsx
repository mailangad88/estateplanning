import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CONSULT_CTA, CONSULT_PHRASE, CONSULT_WITH, consult, firm, packages } from "@/config/firm";
import { TOOLS } from "@/config/tools";
import { getFaqs } from "@/lib/content";
import { CardGrid, FaqList } from "@/components/ui";
import { EmailCapture } from "@/components/capture";
import { HeroFamilyHome, SpotVideoCall } from "@/components/visuals";
import { fullLibrary, lifeBoard } from "@/config/life-game";
import { LifeGame } from "@/components/life-game";
import { Band, FeatureCard, IconBadge, SectionHead, Steps, TrustRow } from "@/components/landing";

export const metadata: Metadata = {
  title: { absolute: `Estate planning attorney | ${firm.brandName}` },
  description: `Wills, living trusts and powers of attorney for families, prepared by an Illinois estate planning attorney in our network. Flat fees and a real person on the phone.`,
  alternates: { canonical: "/" },
};

const SITUATIONS = [
  { href: "/wills", title: "I have no will or plan at all", description: "What a will does, and what it cannot do.", image: "/media/illustrations/HeroWills.webp" },
  { href: "/living-trusts", title: "I own a home and have kids", description: "Whether a living trust helps, and when it does not.", image: "/media/illustrations/HeroFamilyHome.webp" },
  { href: "/estate-planning-for-parents", title: "My parent is aging and I am worried", description: "The documents that matter first, and how to start the talk." },
  { href: "/probate", title: "Someone I love just died and I am the executor or heir", description: "What to do first, and what has a deadline." },
  { href: "/learn/basics/when-to-update-your-estate-plan", title: "I have a plan but it is old", description: "When a plan is worth reviewing." },
  { href: "/pricing", title: "I just want to know what this costs", description: "Flat fees, shown before you sign." },
];

const TOOL_ICONS: Record<string, string> = { "plan-readiness-assessment": "BadgeCheck", "will-or-trust": "Scale", "probate-cost-estimator": "Receipt" };

export default function Home() {
  const faqs = getFaqs().filter((f) => f.category === "Getting started" || f.category === "Cost and process").slice(0, 6);
  const heroTools = ["plan-readiness-assessment", "will-or-trust", "probate-cost-estimator"].map((s) => TOOLS.find((t) => t.slug === s)).filter((t) => t !== undefined);
  return (
    <>
      <Band className="hero-band" label="Introduction">
        <div className="hero-x">
          <div>
            <h1>
              Protect the people you love, <em>in plain English.</em>
            </h1>
            <p className="lead">
              Wills, living trusts and powers of attorney at flat fees. We match Illinois families with an estate planning attorney in our network.
            </p>
            <p className="cta-row">
              <Link className="button large" href="/book?from=home-hero">{CONSULT_CTA}</Link>
              <Link className="button secondary large" href="/plan-finder">Find my plan in 2 minutes</Link>
            </p>
            <p className="consult-note">Start with {CONSULT_PHRASE}. Tell us what is going on and leave knowing what your family needs. No cost, no obligation.</p>
            <TrustRow
              items={[
                { icon: "Phone", text: `Free ${consult.minutes}-minute first call` },
                { icon: "BadgeCheck", text: "Prepared by an estate planning attorney" },
                { icon: "Lock", text: "Your answers stay confidential" },
              ]}
            />
          </div>
          <div className="art-wrap">
            <div className="art-frame">
              <HeroFamilyHome bare />
            </div>
            <p className="float-note float-note--a" aria-hidden="true">
              <IconBadge name="Baby" tone="gold" size={18} /> Guardian named for the kids
            </p>
            <p className="float-note float-note--b" aria-hidden="true">
              <IconBadge name="ShieldCheck" tone="sage" size={18} /> Home kept out of probate court
            </p>
          </div>
        </div>
      </Band>

      <Band tone="sky" label="Where people start">
        <SectionHead kicker="Start where you are" title="What brings you here today?" lead="Pick the one closest to you. Each page explains it plainly and shows the next step." center />
        <CardGrid media="art" items={SITUATIONS} />
        <p className="cycle-more">
          <Link href="/estate-planning-for" className="arrow-link">
            Other situations: young families, retirees, business owners, special needs <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </p>
      </Band>

      <Band label="How it works">
        <div className="split">
          <div>
            <SectionHead kicker="How it works" title="From first question to signed plan, in four steps" />
            <Steps
              vertical
              steps={[
                { title: `Book a free ${consult.minutes}-minute call`, text: "Pick a time and answer a few quick questions." },
                { title: `Talk it through ${CONSULT_WITH}`, text: "Tell us about your family and what worries you. We work out what you need." },
                { title: "Get a recommendation", text: "If you want help, you get a flat-fee quote. No obligation." },
                { title: "Sign and you're done", text: "We guide the signing and the follow-through." },
              ]}
            />
            <p className="cta-row" style={{ marginTop: 32 }}>
              <Link className="button" href="/book?from=home-steps">{CONSULT_CTA}</Link>
              <Link href="/how-it-works" className="arrow-link">See what happens on the call <ArrowRight size={16} aria-hidden="true" /></Link>
            </p>
          </div>
          <div className="art-frame">
            <SpotVideoCall bare />
          </div>
        </div>
      </Band>

      <Band tone="sand" label="What a plan includes">
        <SectionHead kicker="What you get" title="Four documents do most of the work" center />
        <CardGrid
          media="art"
          items={[
            { href: "/wills", title: "A will", description: "Who gets what, and who raises your kids.", image: "/media/illustrations/HeroWills.webp" },
            { href: "/living-trusts", title: "A living trust", description: "Keeps your home out of probate court.", image: "/media/illustrations/HeroTrusts.webp" },
            { href: "/power-of-attorney", title: "A power of attorney", description: "Someone you trust handles the money.", image: "/media/illustrations/HeroPowersOfAttorney.webp" },
            { href: "/healthcare-directives", title: "Healthcare directives", description: "Your medical wishes, in writing.", image: "/media/illustrations/SpotDocumentsSigned.webp" },
          ]}
        />
        <p className="band-foot">
          Helping after a death instead? See <Link href="/probate">probate</Link> and <Link href="/trust-administration">trust administration</Link>.
        </p>
      </Band>

      <Band label="The life game" className="lgame-band">
        <SectionHead
          kicker="The life game"
          title="What could go wrong if your plan waits?"
          lead="Seven stages of life, one what-if at each. Plan for it or put it off, and watch your family's plan fill in."
          center
        />
        <LifeGame squares={lifeBoard()} bookHref="/book?from=life-game" phone={firm.phone} next={{ label: "Find the right plan in two minutes", href: "/plan-finder" }} library={fullLibrary()} id="game-life" />
      </Band>

      <Band tone="sand" label="Pricing">
        <SectionHead
          kicker="Start with a conversation"
          title="Every family is different, so we start by listening"
          lead={<>A {consult.free ? "free " : ""}{consult.minutes}-minute consultation {CONSULT_WITH} works out which plan fits you. If you want help, the flat fee is in writing before you pay anything. <Link href="/pricing">Fees are listed here</Link> if you want to see them first.</>}
        />
        <div className="tier-grid">
          {packages.map((p) => (
            <div key={p.name} className={`tier${p.name === "Complete" ? " is-featured" : ""}`}>
              <h3>{p.name}</h3>
              <p>{p.for}</p>
              <ul>
                {p.includes.slice(0, 4).map((i) => <li key={i}>{i}</li>)}
              </ul>
              <Link className="arrow-link" href="/pricing">See what is included</Link>
            </div>
          ))}
        </div>
        <p className="cta-row" style={{ marginTop: 28, justifyContent: "center" }}>
          <Link className="button large" href="/book?from=home-plans">{CONSULT_CTA}</Link>
        </p>
      </Band>

      <Band tone="brand" label="Free tools">
        <SectionHead kicker="Not ready to talk yet?" title="Honest answers before you talk to anyone" lead="Free tools that tell you plainly when you do not need us." />
        <div className="feature-grid">
          {heroTools.map((t) => (
            <FeatureCard key={t.slug} icon={TOOL_ICONS[t.slug] ?? "Check"} title={t.title} href={`/tools/${t.slug}`} cta="Try it">
              {t.description}
            </FeatureCard>
          ))}
        </div>
        <p style={{ marginTop: 28 }}>
          <Link href="/tools">All free tools</Link> · <Link href="/free">Free worksheets and kits</Link> · <Link href="/guides">Plain-English guides</Link> · <Link href="/videos">Short videos</Link> · <Link href="/learn">The full library</Link>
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

      <Band tone="sand" label="Common questions" className="home-faq">
        <FaqList faqs={faqs} />
      </Band>
      {/* Client reviews go here once real clients leave them. Never use invented testimonials. */}
    </>
  );
}
