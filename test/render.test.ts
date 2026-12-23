import { describe, expect, it } from 'vitest';
import { render } from '@/lib/card/render';
import { resolveTheme } from '@/lib/card/themes';
import type { Stats } from '@/lib/domain/stats';

const baseStats: Stats = {
  username: 'octocat',
  totalCommits: 1234,
  totalPRs: 84,
  totalIssues: 32,
  currentStreak: 23,
  recentDays: [
    { date: '2026-11-29', count: 0, level: 'NONE' },
    { date: '2026-11-30', count: 2, level: 'FIRST_QUARTILE' },
    { date: '2026-12-01', count: 9, level: 'FOURTH_QUARTILE' },
  ],
  languages: [
    { name: 'TypeScript', bytes: 100000, color: '#3178c6' },
    { name: 'Go', bytes: 50000, color: '#00ADD8' },
    { name: 'Python', bytes: 30000, color: '#3572A5' },
  ],
};

describe('render', () => {
  it('produces a well-formed SVG document', () => {
    const svg = render({ stats: baseStats, theme: resolveTheme(), locale: 'en' });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg.endsWith('</svg>')).toBe(true);
    expect(svg).toContain('TypeScript');
    expect(svg).toContain('1,234');
    expect(svg).toContain('Commits');
  });

  it('escapes language names defensively', () => {
    const svg = render({
      stats: {
        ...baseStats,
        languages: [{ name: '<script>', bytes: 1, color: null }],
      },
      theme: resolveTheme(),
      locale: 'en',
    });
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('&lt;script&gt;');
  });

  it('shows Day Streak instead of Stars', () => {
    const svg = render({ stats: baseStats, theme: resolveTheme(), locale: 'en' });
    expect(svg).toContain('Day Streak');
    expect(svg).toContain('>23<');
    expect(svg).toContain('PRs');
    expect(svg).not.toContain('Stars');
  });

  it('includes Japanese labels under locale=ja', () => {
    const svg = render({ stats: baseStats, theme: resolveTheme(), locale: 'ja' });
    expect(svg).toContain('コミット');
    expect(svg).toContain('プルリクエスト');
    expect(svg).toContain('連続日数');
  });

  it('draws one heatmap cell per day, colored by level', () => {
    const theme = resolveTheme({ theme: 'midnight' });
    const svg = render({ stats: baseStats, theme, locale: 'en' });
    const cells = svg.match(/<rect class="heat-cell"[^>]*>/g) ?? [];
    expect(cells.length).toBe(3);
    expect(cells[0]).toContain(`fill="${theme.text}" fill-opacity="0.08"`);
    expect(cells[1]).toContain(`fill="${theme.accent}" fill-opacity="0.35"`);
    expect(cells[2]).toContain(`fill="${theme.accent}" fill-opacity="1"`);
  });

  it('right-aligns the latest heatmap column and places weekdays as rows', () => {
    const svg = render({ stats: baseStats, theme: resolveTheme(), locale: 'en' });
    const cells = svg.match(/<rect class="heat-cell"[^>]*>/g) ?? [];
    // 2026-11-29 is a Sunday, 2026-12-01 a Tuesday, all in the last week.
    expect(cells[0]).toContain('x="754" y="30"');
    expect(cells[2]).toContain('x="754" y="54"');
  });

  it('renders the title as one text with two tspans', () => {
    const svg = render({ stats: baseStats, theme: resolveTheme(), locale: 'en' });
    expect(svg).toMatch(
      /<text[^>]*><tspan[^>]*>octocat<\/tspan><tspan[^>]*>'s stats<\/tspan><\/text>/,
    );
  });

  it('includes the animation style with a reduced-motion fallback', () => {
    const svg = render({ stats: baseStats, theme: resolveTheme(), locale: 'en' });
    expect(svg).toContain('<style>');
    expect(svg).toContain('@media (prefers-reduced-motion:no-preference)');
    expect(svg).toContain('class="branch"');
    expect(svg).toContain('class="lang-bar"');
    expect(svg).toContain('class="glow"');
    expect(svg).not.toContain('<script');
  });

  it('counts up to the actual values and leaves zero static', () => {
    const stats = { ...baseStats, totalPRs: 0, totalIssues: 0, currentStreak: 3 };
    const svg = render({ stats, theme: resolveTheme(), locale: 'en' });
    expect(svg.match(/class="counter"/g)).toHaveLength(2);
    expect(svg).not.toContain('--steps:0');
    const frames = [...svg.matchAll(/<g aria-hidden="true">(.*?)<\/g>/g)];
    const values = frames.map((frame) =>
      [...frame[0].matchAll(/>([0-9,]+)<\/text>/g)].map((match) => match[1]),
    );
    expect(values[0]).toHaveLength(24);
    expect(values[1]).toEqual(['0', '1', '2']);
    expect(svg).toMatch(/<\/g><text[^>]*>1,234<\/text>/);
    expect(svg).toMatch(/<\/g><text[^>]*>3<\/text>/);
  });

  it('pulses only the most recent active day, even if today is empty', () => {
    const inactive = { date: '2026-12-02', count: 0, level: 'NONE' } as const;
    const stats = { ...baseStats, recentDays: [...baseStats.recentDays, inactive] };
    const theme = resolveTheme();
    const svg = render({ stats, theme, locale: 'en' });
    const active = svg.match(/<rect class="heat-cell"[^>]*data-latest[^>]*>/g);
    expect(active).toHaveLength(1);
    expect(active?.[0]).toContain('x="754" y="54"');
    const empty = render({ stats: { ...stats, recentDays: [inactive] }, theme, locale: 'en' });
    expect(empty).not.toContain('data-latest=""');
  });

  it('labels every segment, including the fifth language and Other', () => {
    const languages = ['Jupyter Notebook', 'Swift', 'TypeScript', 'HTML', 'Python', 'Go'].map(
      (name) => ({ name, bytes: 100, color: null }),
    );
    const svg = render({ stats: { ...baseStats, languages }, theme: resolveTheme(), locale: 'en' });
    expect(svg).toContain('viewBox="0 0 800 200"');
    expect(svg).toContain('Python 16.7%');
    expect(svg).toContain('Other 16.7%');
    expect(svg).not.toContain('Go 16.7%');
  });

  it('renders without crashing when there are no languages', () => {
    const svg = render({
      stats: { ...baseStats, languages: [] },
      theme: resolveTheme(),
      locale: 'en',
    });
    expect(svg.startsWith('<svg')).toBe(true);
  });

  it('omits the border when hideBorder is true', () => {
    const theme = resolveTheme({ hideBorder: true });
    const svg = render({ stats: baseStats, theme, locale: 'en' });
    // Border element uses `url(#card-border)` — should not appear.
    expect(svg).not.toContain('url(#card-border)');
  });
});
