/**
 * Composition root for the stats card. Pure function: given a `Stats` and
 * a resolved theme, produce a deterministic SVG string.
 */

import type { Stats } from '../domain/stats.js';
import { backgroundDefs, backgroundLayers } from './components/background.js';
import { heatmap } from './components/heatmap.js';
import { languageBar } from './components/language-bar.js';
import { type Metric, metricGrid } from './components/metric-grid.js';
import { title } from './components/title.js';
import { type Locale, strings } from './i18n.js';
import type { ResolvedTheme } from './themes.js';
import { CARD } from './tokens.js';

export interface RenderInput {
  readonly stats: Stats;
  readonly theme: ResolvedTheme;
  readonly locale: Locale;
}

// CSS only: an SVG embedded via <img> never runs scripts.
// `both` fill mode means that where animations don't run, the elements
// just show in their final state.
const ANIMATION_STYLE = [
  '<style>',
  '@keyframes rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
  '@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}',
  '@keyframes fade{from{opacity:0}to{opacity:1}}',
  '@keyframes breathe{0%,100%{opacity:1}50%{opacity:0.55}}',
  '.metric{animation:rise 0.5s ease-out both}',
  '.lang-bar{transform-box:fill-box;transform-origin:left;animation:grow 0.8s ease-out 0.2s both}',
  '.heat-cell{animation:fade 0.2s ease-out both}',
  '.glow{animation:breathe 6s ease-in-out infinite}',
  '@media (prefers-reduced-motion:reduce){.metric,.lang-bar,.heat-cell,.glow{animation:none}}',
  '</style>',
].join('');

export function render({ stats, theme, locale }: RenderInput): string {
  const t = strings(locale);

  const metrics: Metric[] = [
    { value: stats.totalCommits, label: t.commits },
    { value: stats.totalPRs, label: t.prs },
    { value: stats.totalIssues, label: t.issues },
    { value: stats.currentStreak, label: t.streak },
  ];

  const body = [
    ANIMATION_STYLE,
    backgroundLayers(theme),
    title(theme, stats.username),
    metricGrid(theme, metrics),
    heatmap(theme, stats.recentDays),
    languageBar(theme, stats.languages, t.other),
  ].join('');

  return svgDocument(body, theme);
}

export function svgDocument(body: string, theme: ResolvedTheme): string {
  // `role="img"` and a generated <title> are accessibility-friendly.
  // No <script>, no <foreignObject>: keeps the SVG safe for embedding.
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" `,
    `viewBox="0 0 ${CARD.width} ${CARD.height}" `,
    `width="${CARD.width}" height="${CARD.height}" `,
    `preserveAspectRatio="xMidYMid meet" `,
    `role="img" aria-label="GitHub activity stats card">`,
    `<defs>${backgroundDefs(theme)}</defs>`,
    body,
    `</svg>`,
  ].join('');
}
