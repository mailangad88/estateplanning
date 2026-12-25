import fs from "node:fs";
import path from "node:path";
import { getMagnets } from "@/lib/magnets";
import { getQuizzes } from "@/lib/quizzes";
import { describe, expect, it } from "vitest";
import { MONEY_PAGES } from "@/content/money-pages";
import { TOOLS } from "@/config/tools";
import { DECISIONS, decisionPath } from "@/config/decisions";
import { EXPLAINERS } from "@/explainers/data";
import { MERGED_PAGES } from "@/config/merged-pages";
import { getAllArticles } from "@/lib/library";
import { getAudiences, getChecklists, getComparisons, getGlossary, getGuides, getLessons, getLifeEvents, getPosts } from "@/lib/content";

const STATIC = ["/free", "/quizzes", "/", "/plan-finder", "/book", "/resources", "/pricing", "/about", "/contact", "/guides", "/blog", "/compare", "/life-events", "/estate-planning-for", "/decide", "/learn", "/estate-planning", "/tools", "/checklists", "/explainers", "/videos", "/course", "/glossary", "/faq", "/mistakes", "/legal/privacy", "/legal/disclaimer", "/legal/sms-terms", "/legal/how-we-work", "/editorial-policy", "/intake", "/callback", "/my-plan", ...Object.values(MONEY_PAGES).map((m) => m.path)];

function knownPaths() {
  const s = new Set(STATIC);
  getGuides().forEach((g) => s.add(`/guides/${g.slug}`));
  getPosts().forEach((p) => s.add(`/blog/${p.slug}`));
  getComparisons().forEach((c) => s.add(`/compare/${c.slug}`));
  getLifeEvents().forEach((l) => s.add(`/life-events/${l.slug}`));
  getChecklists().forEach((c) => s.add(`/checklists/${c.slug}`));
  getAudiences().forEach((a) => s.add(`/estate-planning-for/${a.slug}`));
  getLessons().forEach((l) => s.add(`/course/${l.day}`));
  TOOLS.forEach((t) => s.add(`/tools/${t.slug}`));
  DECISIONS.forEach((d) => s.add(decisionPath(d.slug)));
  EXPLAINERS.forEach((e) => s.add(`/explainers/${e.slug}`));
  getMagnets().forEach((m) => s.add(`/free/${m.slug}`));
  getQuizzes().forEach((q) => s.add(`/quizzes/${q.slug}`));
  getAllArticles().forEach((a) => s.add(a.url));
  return s;
}

describe("internal links in content", () => {
  it("every markdown link points to a page that exists", () => {
    const paths = knownPaths();
    const glossary = new Set(getGlossary().map((g) => g.slug));
    const broken: string[] = [];
    const root = path.join(process.cwd(), "content");
    for (const dir of ["guides", "blog", "compare", "life-events", "course", "audiences"]) {
      for (const f of fs.readdirSync(path.join(root, dir)).filter((x) => x.endsWith(".md"))) {
        const text = fs.readFileSync(path.join(root, dir, f), "utf8");
        for (const m of text.matchAll(/\]\((\/[^)\s]*)\)/g)) {
          const [p, hash] = m[1].split("#");
          const clean = p.split("?")[0].replace(/\/$/, "") || "/";
          if (clean === "/glossary" && hash && !glossary.has(hash)) broken.push(`${dir}/${f}: ${m[1]}`);
          else if (!paths.has(clean)) broken.push(`${dir}/${f}: ${m[1]}`);
        }
      }
    }
    expect(broken).toEqual([]);
  }, 30_000);

  it("every related slug resolves", () => {
    const all = new Set([...getGuides(), ...getPosts(), ...getComparisons(), ...getLifeEvents(), ...getChecklists(), ...getAudiences()].map((x) => x.slug));
    // Slugs of pages merged into the library still resolve (src/lib/links.ts sends them to the library article).
    for (const [from] of MERGED_PAGES) all.add(from.split("/").pop()!);
    const missing: string[] = [];
    for (const doc of [...getGuides(), ...getPosts(), ...getComparisons(), ...getLifeEvents(), ...getAudiences()]) {
      for (const r of doc.related) if (!all.has(r)) missing.push(`${doc.slug} -> ${r}`);
    }
    for (const p of getPosts()) if (!getGuides().some((g) => g.slug === p.pillar)) missing.push(`${p.slug} pillar -> ${p.pillar}`);
    expect(missing).toEqual([]);
  });

  it("audience pages have the required fields and the sensitive flag where needed", () => {
    const audiences = getAudiences();
    expect(audiences.length).toBe(15);
    const sensitive = audiences.filter((a) => a.sensitive).map((a) => a.slug).sort();
    expect(sensitive).toEqual(["after-a-death", "after-a-diagnosis", "lgbtq-couples", "special-needs-families"]);
    for (const a of audiences) {
      expect(a.reviewed).toBe(false);
      expect(a.answer.length).toBeGreaterThan(0);
      expect(a.hooks.length).toBeGreaterThan(0);
      expect(a.faqs.length).toBeGreaterThanOrEqual(5);
      expect(a.magnet).not.toBeNull();
    }
  });

  it("money pages and key TSX pages link only to pages that exist", () => {
    const paths = knownPaths();
    const glossary = new Set(getGlossary().map((g) => g.slug));
    const found: string[] = [];
    const text = JSON.stringify(MONEY_PAGES);
    for (const m of text.matchAll(/\]\((\/[^)\s"]*)\)/g)) found.push(m[1]);
    for (const m of text.matchAll(/"href":"(\/[^"]*)"/g)) found.push(m[1]);
    for (const f of ["src/app/page.tsx", "src/app/pricing/page.tsx", "src/app/contact/page.tsx", "src/app/layout.tsx", "src/components/MegaFooter.tsx", "src/config/navigation.ts", "src/config/life-stages.ts"]) {
      const src = fs.readFileSync(path.join(process.cwd(), f), "utf8");
      for (const m of src.matchAll(/(?:href=|href: )"(\/[^"]*)"/g)) found.push(m[1]);
      for (const m of src.matchAll(/\]\((\/[^)\s"]*)\)/g)) found.push(m[1]);
    }
    const broken = found.filter((l) => {
      const [withQuery, hash] = l.split("#");
      const clean = withQuery.split("?")[0].replace(/\/$/, "") || "/";
      if (clean === "/glossary" && hash) return !glossary.has(hash);
      return !paths.has(clean);
    });
    expect(found.length).toBeGreaterThan(50);
    expect(broken).toEqual([]);
  });
});
