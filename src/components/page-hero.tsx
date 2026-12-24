import type { ReactNode } from "react";
import { illustrationAlt, illustrationSrc, topicFor, type Tone } from "@/lib/visual-topic";
import { ICON_MAP } from "@/components/visual-card";

const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/**
 * Illustrated page hero: words on the left, a large illustration on the right, on a soft tinted band.
 * The picture, icon and colour come from the page's path and title unless `art`/`tone` are given.
 */
export function PageHero({
  title, lead, kicker, crumbs, path, art, tone, children, compact, noArt, plain: plainProp, aside, illustrated,
}: {
  title: ReactNode;
  lead?: ReactNode;
  kicker?: string;
  crumbs?: ReactNode;
  /** Used with the title to pick an illustration when `art` is not set. */
  path?: string;
  art?: string;
  tone?: Tone;
  /** Buttons or links under the lead. */
  children?: ReactNode;
  /** Smaller type and art, for long reading pages. */
  compact?: boolean;
  /** Leave the illustration out, for pages where the first task (a form) should sit above the fold. */
  noArt?: boolean;
  /** Plain look: no illustration, no icon badge, no tinted band. `aside` (a photo slot, say) takes the art's place. */
  plain?: boolean;
  aside?: ReactNode;
  /** Opt back in to the old illustrated hero. Off everywhere since 2026-12-24 (less AI-made look). */
  illustrated?: boolean;
}) {
  const plain = plainProp ?? !illustrated;
  const t = topicFor(path, typeof title === "string" ? title : undefined);
  const src = illustrationSrc(art ?? t.art);
  const alt = illustrationAlt(art ?? t.art, typeof title === "string" ? title : undefined);
  const Icon = ICON_MAP[t.icon];
  const tn = tone ?? t.tone;
  const showArt = !noArt && !plain;
  const cls = plain
    ? `band page-hero page-hero--plain${aside ? "" : " page-hero--no-art"}`
    : `band page-hero stage-hero stage-hero--${tn}${compact ? " page-hero--compact" : ""}${noArt ? " page-hero--no-art" : ""}`;
  return (
    <section className={cls}>
      <div className="band__inner">
        {crumbs}
        <div className="hero-x">
          <div className="page-hero__text">
            {kicker && (
              <p className="page-hero__kicker">
                {Icon && !plain && <span className={`icon-badge icon-badge--${tn === "accent" ? "" : tn}`}><Icon size={18} aria-hidden="true" /></span>}
                {kicker}
              </p>
            )}
            <h1>{title}</h1>
            {lead && <p className="lead">{lead}</p>}
            {children}
          </div>
          {plain && aside && <div className="page-hero__aside">{aside}</div>}
          {showArt && (
            <div className="art-wrap page-hero__art">
              <div className="art-frame">
                {/* Phones skip the picture (CSS hides it), and the empty source stops them downloading it. */}
                <picture>
                  <source media="(max-width: 560px)" srcSet={BLANK} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={alt} width={1600} height={960} fetchPriority="high" decoding="async" />
                </picture>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
