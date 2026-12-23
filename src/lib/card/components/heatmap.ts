/**
 * Contribution heatmap for the last 26 weeks, drawn in the top-right.
 * Columns are weeks (Sunday first, like GitHub), rows are weekdays. The
 * last column is aligned to the card's right padding.
 */

import type { ContributionDay, ContributionLevel } from '../../domain/stats.js';
import { escapeXml } from '../escape.js';
import type { ResolvedTheme } from '../themes.js';
import { HEATMAP } from '../tokens.js';

const LEVEL_OPACITY: Record<Exclude<ContributionLevel, 'NONE'>, number> = {
  FIRST_QUARTILE: 0.35,
  SECOND_QUARTILE: 0.55,
  THIRD_QUARTILE: 0.78,
  FOURTH_QUARTILE: 1,
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function heatmap(theme: ResolvedTheme, days: ReadonlyArray<ContributionDay>): string {
  const lastDate = days.at(-1)?.date;
  if (lastDate === undefined) return '';
  const latest = [...days].reverse().find((day) => day.level !== 'NONE');
  const last = new Date(`${lastDate}T00:00:00Z`);
  const pitch = HEATMAP.cell + HEATMAP.gap;

  return days
    .map((day) => {
      const date = new Date(`${day.date}T00:00:00Z`);
      const weekday = date.getUTCDay();
      const daysBack = Math.round((last.getTime() - date.getTime()) / DAY_MS);
      const weeksBack = (daysBack - last.getUTCDay() + weekday) / 7;
      const column = HEATMAP.weeks - 1 - weeksBack;
      const x = HEATMAP.right - HEATMAP.cell - weeksBack * pitch;
      const y = HEATMAP.top + weekday * pitch;
      const fill = day.level === 'NONE' ? theme.text : theme.accent;
      // The level goes in fill-opacity, not opacity, so the fade-in on opacity
      // doesn't overwrite it.
      const opacity = day.level === 'NONE' ? 0.08 : LEVEL_OPACITY[day.level];
      const delay = 200 + column * 50 + weekday * 22;
      const highlight =
        day === latest
          ? ` data-latest="" stroke="${escapeXml(theme.accent)}" stroke-opacity="0"`
          : '';
      return `<rect class="heat-cell" x="${x}" y="${y}" width="${HEATMAP.cell}" height="${HEATMAP.cell}" rx="${HEATMAP.radius}" ry="${HEATMAP.radius}" fill="${escapeXml(fill)}" fill-opacity="${opacity}" style="--delay:${delay}ms"${highlight} />`;
    })
    .join('');
}
