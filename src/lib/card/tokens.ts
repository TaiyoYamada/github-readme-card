/**
 * Design tokens. Every layout/typography number used by the renderer is
 * declared here so visual tweaks are isolated from composition logic.
 */

export const CARD = {
  width: 800,
  height: 200,
  padding: { x: 36, y: 28 },
  /** Right edge of the left column (title + metrics); the heatmap sits to the right. */
  leftColumnRight: 430,
} as const;

export const TYPO = {
  eyebrow: 10,
  title: 21,
  metric: 27,
  metricLabel: 12,
  legend: 12,
  fontFamily:
    "'Inter','SF Pro Text','Helvetica Neue','Segoe UI',system-ui,-apple-system,sans-serif",
  monoFamily: "'JetBrains Mono','SF Mono','Menlo','Consolas',monospace",
} as const;

export const RADIUS = {
  card: 16,
  bar: 3,
  dot: 4,
} as const;

export const LANGUAGE_DISPLAY = {
  /** Number of named segments shown in the bar before grouping into Other. */
  topN: 5,
  barHeight: 6,
  legendDot: 8,
  /** Minimum visible % for a language to keep its own segment; smaller goes into Other. */
  minPercent: 1.5,
} as const;

export const HEATMAP = {
  weeks: 26,
  cell: 10,
  gap: 2,
  radius: 2,
  /** Right edge of the last column, aligned with the card's right padding. */
  right: 764,
  top: 30,
} as const;
