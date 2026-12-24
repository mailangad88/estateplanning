import type { ReactNode } from "react";
import { firm } from "@/config/firm";
import { Figure } from "../Figure";
import { Text } from "../primitives";
import { c, lineProps, type ColorName } from "../tokens";
import { fillOf } from "../illustrations/kit";
import type { CoverFormat } from "./motifs";

export type CoverPalette = "accent" | "sage" | "clay" | "gold";

export type ResourceCoverProps = {
  title: string;
  subtitle?: string;
  /** Small label above the title, such as "Free checklist". */
  kicker?: string;
  /** Icon name from the house icon set. */
  icon: string;
  palette: CoverPalette;
  /** Quieter composition for sensitive topics: fewer shapes, softer colour. */
  calm?: boolean;
  /** Composition variant: decides the motif beside the icon. */
  format?: CoverFormat;
  /** What the resource contains, listed on the plain cover (first lines that fit). */
  inside?: string[];
  pages?: number;
  bare?: boolean;
  caption?: ReactNode;
};

const palettes: Record<CoverPalette, { main: ColorName; tint: ColorName; deep: ColorName; second: ColorName; secondTint: ColorName }> = {
  accent: { main: "accent", tint: "accentTint", deep: "accentDeep", second: "clay", secondTint: "clayTint" },
  sage: { main: "sage", tint: "sageTint", deep: "sage", second: "accent", secondTint: "accentTint" },
  clay: { main: "clay", tint: "clayTint", deep: "clay", second: "accent", secondTint: "accentTint" },
  gold: { main: "gold", tint: "goldTint", deep: "gold", second: "accent", secondTint: "accentTint" },
};

/** Greedy word wrap by character budget. */
export function wrapText(text: string, maxChars: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (line && (line + " " + word).length > maxChars) {
      out.push(line);
      line = word;
    } else {
      line = line ? line + " " + word : word;
    }
  }
  if (line) out.push(line);
  return out;
}

/** Word wrap that avoids a one-word widow on the last line when a narrower wrap keeps the same line count. */
export function balancedWrap(text: string, maxChars: number): string[] {
  const base = wrapText(text, maxChars);
  const last = base[base.length - 1] ?? "";
  if (base.length < 2 || last.length >= 7) return base;
  for (let m = maxChars - 1; m >= Math.ceil(maxChars * 0.7); m--) {
    const alt = wrapText(text, m);
    if (alt.length === base.length && (alt[alt.length - 1]?.length ?? 0) >= 7) return alt;
  }
  return base;
}

/**
 * Book or report style cover, portrait 600 x 800. Used for lead magnet
 * landing pages, emails and PDF cover pages.
 */
export function ResourceCover({ title, subtitle, kicker, palette, inside, pages, bare, caption }: ResourceCoverProps) {
  const p = palettes[palette];
  // Pick the largest title size that fits in four lines.
  let size = 52;
  let lines = balancedWrap(title, Math.floor(488 / (size * 0.53)));
  while (lines.length > 4 && size > 36) {
    size -= 3;
    lines = balancedWrap(title, Math.floor(488 / (size * 0.53)));
  }
  const lh = size * 1.14;
  const titleTop = kicker ? 150 : 110;
  const titleBottom = titleTop + size + (lines.length - 1) * lh;
  // Plain document cover (2026-12-24, less AI-made look): title, subtitle and type in text only, no art panel.
  const subWrapped = subtitle ? wrapText(subtitle, 36) : [];
  const maxSub = Math.max(0, Math.floor((690 - (titleBottom + 48)) / 30) + 1);
  // Never cut a subtitle mid-phrase: if it does not fit, leave it out.
  const subLines = subWrapped.length <= Math.min(4, maxSub) ? subWrapped : [];
  // "Inside" list under the subtitle: whole items only, each at most two lines, stopping above the footer rule.
  const insideTop = (subLines.length ? titleBottom + 48 + (subLines.length - 1) * 30 : titleBottom) + 64;
  const insideRows: { text: string; y: number; first: boolean }[] = [];
  let y = insideTop + 34;
  for (const item of inside ?? []) {
    const w = wrapText(item, 44);
    if (w.length > 2 || y + (w.length - 1) * 24 > 700) break;
    w.forEach((t, i) => insideRows.push({ text: t, y: y + i * 24, first: i === 0 }));
    y += w.length * 24 + 14;
  }
  return (
    <Figure
      width={600}
      height={800}
      bare={bare}
      caption={caption}
      title={`${title}${kicker ? ` (${kicker})` : ""}`}
      desc={`Cover of a ${firm.brandName} resource titled "${title}"${subtitle ? `, ${subtitle}` : ""}. Plain text on a paper-coloured page.`}
    >
      <rect width={600} height={800} style={fillOf("paper")} />
      <rect width={12} height={800} style={fillOf(p.main)} />
      {kicker ? (
        <Text x={64} y={92} size={15} weight={700} color="muted">
          {kicker.toUpperCase()}
        </Text>
      ) : null}
      <line x1={64} x2={536} y1={titleTop - 22} y2={titleTop - 22} style={{ stroke: c.ink }} strokeWidth={2} {...lineProps} />
      {lines.map((l, i) => (
        <Text key={i} x={64} y={titleTop + size + i * lh} size={size} weight={700} color="ink">
          {l}
        </Text>
      ))}
      {subLines.map((l, i) => (
        <Text key={i} x={64} y={titleBottom + 48 + i * 30} size={22} color="muted">
          {l}
        </Text>
      ))}
      {insideRows.length > 0 && (
        <g>
          <Text x={64} y={insideTop} size={14} weight={700} color="muted">
            INSIDE
          </Text>
          {insideRows.map((r, i) => (
            <g key={i}>
              {r.first && <rect x={64} y={r.y - 7} width={8} height={2} style={fillOf(p.main)} />}
              <Text x={84} y={r.y} size={18} color="ink">
                {r.text}
              </Text>
            </g>
          ))}
        </g>
      )}
      <line x1={64} x2={536} y1={738} y2={738} style={{ stroke: c.line }} strokeWidth={2} {...lineProps} />
      <Text x={64} y={772} size={18} weight={700} color="muted">
        {firm.brandName}
      </Text>
      {pages ? (
        <Text x={536} y={772} size={16} color="muted" anchor="end">
          {`${pages} printable pages`}
        </Text>
      ) : null}
    </Figure>
  );
}
