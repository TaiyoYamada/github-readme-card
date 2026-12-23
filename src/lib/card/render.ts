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

// 動きの設定に対応しないビューアでも、静止画には確定値が残る。
const ANIMATION_STYLE = `<style>
@media (prefers-reduced-motion:no-preference) {
  @keyframes draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
  @keyframes rise { from { opacity: 0; transform: translateY(10px) } }
  @keyframes count { from { transform: translateY(var(--distance)) } to { transform: translateY(0) } }
  @keyframes grow { from { transform: scaleX(0) } to { transform: scaleX(1) } }
  @keyframes wave {
    0% { opacity: .08; transform: scale(.55) }
    60% { opacity: 1; transform: scale(1.12) }
    100% { opacity: 1; transform: scale(1) }
  }
  @keyframes pulse {
    0%, 100% { stroke-opacity: 0; stroke-width: 0 }
    50% { stroke-opacity: .9; stroke-width: 1.6 }
  }
  @keyframes drift {
    0%, 100% { transform: translate(0,0); opacity: 1 }
    50% { transform: translate(-420px,24px); opacity: .65 }
  }
  .branch { stroke-dasharray: 1; animation: draw .65s ease-out both }
  .metric { animation: rise .45s ease-out var(--delay) both }
  .counter { animation: count 1.1s steps(var(--steps),end) var(--delay) both }
  .lang-bar { transform-box: fill-box; transform-origin: left; animation: grow 1.2s cubic-bezier(.22,.75,.25,1) .5s both }
  .heat-cell {
    --wave: wave .38s ease-out var(--delay) both;
    transform-box: fill-box;
    transform-origin: center;
    animation: var(--wave);
  }
  .heat-cell[data-latest] { animation: var(--wave), pulse 3s ease-in-out 2s infinite }
  .glow { animation: drift 12s ease-in-out infinite }
}
</style>`;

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
