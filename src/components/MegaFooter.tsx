import Link from "next/link";
import { MONEY_PAGES } from "@/content/money-pages";
import { TOOLS } from "@/config/tools";
import { LIFE_STAGES } from "@/config/life-stages";
import { getHubs } from "@/lib/hubs";
import { getCities } from "@/lib/library";
import { servedStates } from "@/config/firm";

/**
 * City pages linked from every page. Search Console (Dec 2026) had these ranking 13-19 for "[city] estate planning
 * lawyer" with almost no internal links. St. Charles (the office) and the Fox Valley first, then the larger suburbs.
 */
const FOOTER_CITIES = ["st-charles", "geneva", "batavia", "aurora", "naperville", "elgin", "wheaton", "oswego", "yorkville", "plainfield", "palatine", "lake-forest", "chicago"];

const SERVICE_KEYS = ["wills", "living-trusts", "power-of-attorney", "healthcare-directives", "probate", "trust-administration", "estate-planning-for-parents"];

/**
 * Grouped site map shown above the legal notices. Counts and lists come from the same data the hubs use.
 * The order is the column order: on desktop the groups flow down three columns (src/app/polish/pages.css),
 * Services + life stage + Company, then Free tools + Free resources, then Learn + Near you, which keeps the
 * three columns about the same height. Re-check that balance when adding a group or a long list.
 */
export default function MegaFooter() {
  const services = SERVICE_KEYS.map((k) => MONEY_PAGES[k]).filter(Boolean);
  const served = servedStates();
  const cities = FOOTER_CITIES.map((slug) => getCities().find((c) => c.slug === slug && served.includes(c.state.abbr))).filter((c) => c !== undefined);
  const hubs = getHubs().filter((h) => h.href !== "/free" && h.href !== "/quizzes" && h.href !== "/tools" && h.href !== "/estate-planning-for");
  return (
    <nav className="mega-footer" aria-label="Site map">
      <div>
        <h2>Services</h2>
        <ul>
          {services.map((m) => (
            <li key={m.path}><Link href={m.path}>{m.crumb}</Link></li>
          ))}
          <li><Link href="/pricing">Pricing</Link></li>
          <li><Link href="/how-it-works">How it works</Link></li>
        </ul>
      </div>
      <div>
        <h2>By life stage</h2>
        <ul>
          {LIFE_STAGES.map((s) => (
            <li key={s.slug}><Link href={`/estate-planning-for/${s.slug}`}>{s.label}</Link></li>
          ))}
          <li><Link href="/estate-planning-for">More situations</Link></li>
        </ul>
      </div>
      <div>
        <h2>Company</h2>
        <ul>
          <li><Link href="/about">About</Link></li>
          <li><Link href="/about-the-attorney">About the attorney</Link></li>
          <li><Link href="/editorial-policy">How we review</Link></li>
          <li><Link href="/contact">Contact</Link></li>
          <li><Link href="/intake">Full intake form</Link></li>
          <li><Link href="/callback">Request a call back</Link></li>
          <li><Link href="/legal/privacy">Privacy</Link></li>
          <li><Link href="/legal/disclaimer">Disclaimer</Link></li>
          <li><Link href="/legal/sms-terms">Text message terms</Link></li>
          <li><Link href="/legal/how-we-work">How we work</Link></li>
        </ul>
      </div>
      <div>
        <h2>Free tools</h2>
        <ul>
          {TOOLS.map((t) => (
            <li key={t.slug}><Link href={`/tools/${t.slug}`}>{t.title}</Link></li>
          ))}
          <li><Link href="/tools">All tools</Link></li>
        </ul>
      </div>
      <div>
        <h2>Free resources</h2>
        <ul>
          <li><Link href="/my-plan">My family plan</Link></li>
          <li><Link href="/free">Free downloads and email courses</Link></li>
          <li><Link href="/quizzes">Quizzes</Link></li>
          <li><Link href="/checklists">Checklists</Link></li>
          <li><Link href="/course">7-day course</Link></li>
        </ul>
      </div>
      <div>
        <h2>Learn</h2>
        <ul>
          {hubs.map((h) => (
            <li key={h.href}><Link href={h.href}>{h.label}</Link> <span className="count">({h.count})</span></li>
          ))}
          <li><Link href="/resources">Everything in one place</Link></li>
        </ul>
      </div>
      {cities.length > 0 && (
        <div>
          <h2>Near you</h2>
          <ul>
            {cities.map((c) => (
              <li key={c.url}><Link href={c.url}>{c.name}</Link></li>
            ))}
            <li><Link href={`/estate-planning/${cities[0].state.slug}#cities`}>All {cities[0].state.name} cities</Link></li>
          </ul>
        </div>
      )}
    </nav>
  );
}
