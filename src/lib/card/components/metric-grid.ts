/**
 * Four metric tiles in a single row within the left column: number on top,
 * label below.
 */

import { escapeXml } from '../escape.js';
import { formatNumber } from '../i18n.js';
import type { ResolvedTheme } from '../themes.js';
import { CARD, TYPO } from '../tokens.js';
import { svgText } from './primitives.js';

export interface Metric {
  readonly value: number;
  readonly label: string;
}

const NUMBER_BASELINE = 92;
const LABEL_BASELINE = 114;
const ROW_HEIGHT = 40;
const MAX_STEPS = 24;

export function metricGrid(theme: ResolvedTheme, metrics: ReadonlyArray<Metric>): string {
  const columnWidth = CARD.leftColumnRight - CARD.padding.x;
  const tileWidth = columnWidth / metrics.length;

  const clip = `<clipPath id="number-window"><rect x="0" y="${NUMBER_BASELINE - 31}" width="${CARD.leftColumnRight}" height="${ROW_HEIGHT}"/></clipPath>`;
  const tiles = metrics
    .map((metric, idx) => {
      const tileX = CARD.padding.x + tileWidth * idx;
      const value = formatNumber(metric.value);
      const size = Math.min(TYPO.metric, (tileWidth - 8) / (value.length * 0.62));
      // 途中の値は窓の上に並べる。アニメーションが止まった状態で見えるのは確定値だけ。
      const steps = Math.min(MAX_STEPS, metric.value);
      const frames = Array.from({ length: steps }, (_, i) => {
        const progress = i / steps;
        // 小さな値でも毎回1以上進むよう、残りの増分だけを減速させる。
        const count = i + Math.floor((metric.value - steps) * (1 - (1 - progress) ** 2));
        const y = NUMBER_BASELINE - (steps - i) * ROW_HEIGHT;
        return `<text x="${tileX}" y="${y}">${formatNumber(count)}</text>`;
      }).join('');
      const motion =
        steps > 0
          ? ` class="counter" style="--steps:${steps};--distance:${steps * ROW_HEIGHT}px"`
          : '';
      const number = [
        '<g clip-path="url(#number-window)">',
        `<g${motion} fill="${escapeXml(theme.title)}" font-size="${size}" font-family="${escapeXml(TYPO.monoFamily)}" font-weight="600" letter-spacing="-0.4">`,
        frames ? `<g aria-hidden="true">${frames}</g>` : '',
        `<text x="${tileX}" y="${NUMBER_BASELINE}">${value}</text>`,
        '</g></g>',
      ].join('');
      const label = svgText(metric.label, {
        x: tileX,
        y: LABEL_BASELINE,
        fill: theme.text,
        fontSize: TYPO.metricLabel,
        fontFamily: TYPO.fontFamily,
        fontWeight: 500,
      });
      return `<g class="metric" style="--delay:${120 + idx * 115}ms">${number}${label}</g>`;
    })
    .join('');
  return clip + tiles;
}
