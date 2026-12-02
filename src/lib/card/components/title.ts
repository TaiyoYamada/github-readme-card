/**
 * Card title row: `${username}'s stats`. The username is rendered in the
 * theme's title color, with the trailing `'s stats` softened to text color
 * so the eye lands on the handle first.
 */

import { escapeXml } from '../escape.js';
import type { ResolvedTheme } from '../themes.js';
import { CARD, TYPO } from '../tokens.js';

export function title(theme: ResolvedTheme, username: string): string {
  const baseline = 44;

  // Two tspans in one <text> so the suffix follows the handle's real width.
  // fill-opacity rather than opacity: tspan doesn't take opacity in SVG 1.1.
  return [
    `<text x="${CARD.padding.x}" y="${baseline}" font-size="${TYPO.languageName}" font-family="${escapeXml(TYPO.fontFamily)}" letter-spacing="-0.2">`,
    `<tspan fill="${escapeXml(theme.title)}" font-weight="600">${escapeXml(username)}</tspan>`,
    `<tspan fill="${escapeXml(theme.text)}" font-weight="500" fill-opacity="0.7">'s stats</tspan>`,
    `</text>`,
  ].join('');
}
