/**
 * Card title row: `${username}'s stats`. The username is rendered in the
 * theme's title color, with the trailing `'s stats` softened to text color
 * so the eye lands on the handle first.
 */

import { escapeXml } from '../escape.js';
import type { ResolvedTheme } from '../themes.js';
import { CARD, TYPO } from '../tokens.js';

export function title(theme: ResolvedTheme, username: string): string {
  const x = CARD.padding.x;
  const width = CARD.leftColumnRight - x - 34;
  const size = Math.min(TYPO.title, width / (username.length * 0.72 + 3.4));

  // Two tspans in one <text> so the suffix follows the handle's real width.
  return [
    `<g transform="translate(${x} 25)" fill="none" stroke="${escapeXml(theme.accent)}" stroke-width="2" stroke-linecap="round">`,
    '<circle cx="5" cy="5" r="2.6"/><circle cx="5" cy="19" r="2.6"/><circle cx="19" cy="5" r="2.6"/>',
    '<path class="branch" pathLength="1" d="M5 8v8"/><path class="branch" pathLength="1" d="M6 16c3-6 13-1 13-8"/>',
    '</g>',
    `<text x="${x + 34}" y="44" font-size="${size}" font-family="${escapeXml(TYPO.fontFamily)}" letter-spacing="-0.2">`,
    `<tspan fill="${escapeXml(theme.title)}" font-weight="600">${escapeXml(username)}</tspan>`,
    `<tspan fill="${escapeXml(theme.text)}" font-weight="500">'s stats</tspan>`,
    `</text>`,
  ].join('');
}
