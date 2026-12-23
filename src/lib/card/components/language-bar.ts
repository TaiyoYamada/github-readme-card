/**
 * Stacked language bar + legend. Top languages get their own segment;
 * remainders are merged into "Other".
 */

import type { LanguageStat } from '../../domain/stats.js';
import { escapeXml } from '../escape.js';
import type { ResolvedTheme } from '../themes.js';
import { CARD, LANGUAGE_DISPLAY, RADIUS, TYPO } from '../tokens.js';
import { svgText } from './primitives.js';

interface DisplaySegment {
  readonly name: string;
  readonly color: string;
  readonly percent: number; // 0..100
}

const FALLBACK_COLOR = '#9CA3AF';
const OTHER_COLOR = '#4B5563';

const BAR_Y = 140;
const LEGEND_BASELINE = 171;

function buildSegments(
  languages: ReadonlyArray<LanguageStat>,
  otherLabel: string,
): DisplaySegment[] {
  const totalBytes = languages.reduce((s, l) => s + l.bytes, 0);
  if (totalBytes === 0) return [];

  const top = languages.slice(0, LANGUAGE_DISPLAY.topN);
  const rest = languages.slice(LANGUAGE_DISPLAY.topN);

  const segments: DisplaySegment[] = top
    .map((l) => ({
      name: l.name,
      color: l.color ?? FALLBACK_COLOR,
      percent: (l.bytes / totalBytes) * 100,
    }))
    .filter((s) => s.percent >= LANGUAGE_DISPLAY.minPercent);

  const droppedFromTop = top
    .map((l) => ({
      name: l.name,
      color: l.color ?? FALLBACK_COLOR,
      percent: (l.bytes / totalBytes) * 100,
    }))
    .filter((s) => s.percent < LANGUAGE_DISPLAY.minPercent);

  const otherBytes =
    rest.reduce((s, l) => s + l.bytes, 0) +
    droppedFromTop.reduce((s, l) => s + (l.percent / 100) * totalBytes, 0);

  if (otherBytes > 0) {
    segments.push({
      name: otherLabel,
      color: OTHER_COLOR,
      percent: (otherBytes / totalBytes) * 100,
    });
  }

  return segments;
}

export function languageBar(
  theme: ResolvedTheme,
  languages: ReadonlyArray<LanguageStat>,
  otherLabel: string,
): string {
  const x = CARD.padding.x;
  const width = CARD.width - CARD.padding.x * 2;
  const segments = buildSegments(languages, otherLabel);

  // Background track so the bar is visible even when stats are empty.
  const track = `<rect x="${x}" y="${BAR_Y}" width="${width}" height="${LANGUAGE_DISPLAY.barHeight}" rx="${RADIUS.bar}" ry="${RADIUS.bar}" fill="${escapeXml(
    theme.text,
  )}" opacity="0.08" />`;

  if (segments.length === 0) return track;

  // Render bar segments using a clip path so the rounded corners stay clean.
  const clipId = 'lang-bar-clip';
  const clip = `<clipPath id="${clipId}"><rect x="${x}" y="${BAR_Y}" width="${width}" height="${LANGUAGE_DISPLAY.barHeight}" rx="${RADIUS.bar}" ry="${RADIUS.bar}" /></clipPath>`;

  let cursor = 0;
  const segs = segments
    .map((s) => {
      const w = (s.percent / 100) * width;
      const rect = `<rect x="${x + cursor}" y="${BAR_Y}" width="${w}" height="${LANGUAGE_DISPLAY.barHeight}" fill="${escapeXml(
        s.color,
      )}" />`;
      cursor += w;
      return rect;
    })
    .join('');
  // The animated group sits inside the clip so the rounded clip stays fixed while the bar grows.
  const segGroup = `<g clip-path="url(#${clipId})"><g class="lang-bar">${segs}</g></g>`;

  // SVG では描画前に文字幅を測れないため、長い言語名に文字数に応じた幅を割り当てる。
  const items = segments.map((segment) => {
    const label = `${segment.name} ${segment.percent.toFixed(1)}%`;
    return { label, color: segment.color, width: label.length * TYPO.legend * 0.56 };
  });
  const total = items.reduce((sum, item) => sum + item.width, 0);
  const offset = LANGUAGE_DISPLAY.legendDot + 8;
  const available = width - offset * items.length;
  const gap = Math.max(12, (available - total) / items.length);
  const scale = Math.min(1, (available - gap * items.length) / total);
  let left = x;
  const legend = items
    .map((item) => {
      const dotR = LANGUAGE_DISPLAY.legendDot / 2;
      const dot = `<circle cx="${left + dotR}" cy="${LEGEND_BASELINE - 4}" r="${dotR}" fill="${escapeXml(item.color)}" />`;
      const text = svgText(item.label, {
        x: left + offset,
        y: LEGEND_BASELINE,
        fill: theme.text,
        fontSize: TYPO.legend * scale,
        fontFamily: TYPO.fontFamily,
        fontWeight: 500,
      });
      left += offset + item.width * scale + gap;
      return dot + text;
    })
    .join('');

  return clip + track + segGroup + legend;
}
