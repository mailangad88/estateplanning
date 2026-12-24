// No imports here: next.config.ts reads this file to build the redirects.

/**
 * Tools that were folded into a stronger tool (2026-12-24 tools audit). Each old URL 301-redirects
 * (next.config.ts) to the tool and section that now does the same job. Keep the list for old links.
 */
export const RETIRED_TOOLS: [from: string, to: string][] = [
  ["estate-tax-estimator", "/tools/state-death-tax-checker"],
  ["guardian-fund-calculator", "/tools/life-insurance-needs#guardian-fund"],
  ["medicaid-lookback-date", "/tools/medicaid-savings-runway#look-back"],
];

/** Quizzes folded into a stronger quiz in the same audit. Served as 301s like RETIRED_TOOLS. */
export const RETIRED_QUIZZES: [from: string, to: string][] = [
  // Asked the same questions as the Illinois probate check, without the Illinois rules. The launch is Illinois only.
  ["probate-risk-check", "/quizzes/illinois-probate-check"],
];
