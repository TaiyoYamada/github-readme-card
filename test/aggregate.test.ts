import { describe, expect, it } from 'vitest';
import type { ContributionDay } from '@/lib/domain/stats';
import {
  aggregateLanguages,
  type ContributionsBucket,
  currentStreak,
  mergeDays,
  sumCommits,
  yearWindows,
} from '@/lib/github/aggregate';
import type { RepoNodeData } from '@/lib/github/schemas';

const repo = (
  name: string,
  archived: boolean,
  langs: Array<[string, number, string | null]>,
): RepoNodeData => ({
  name,
  isArchived: archived,
  isPrivate: false,
  languages: {
    edges: langs.map(([n, size, color]) => ({
      size,
      node: { name: n, color },
    })),
  },
});

const bucket = (
  commits: number,
  restricted: number,
  days: Array<[string, number]>,
): ContributionsBucket => ({
  totalCommitContributions: commits,
  restrictedContributionsCount: restricted,
  contributionCalendar: {
    weeks: [
      {
        contributionDays: days.map(([date, count]) => ({
          date,
          contributionCount: count,
          contributionLevel: count > 0 ? 'FIRST_QUARTILE' : 'NONE',
        })),
      },
    ],
  },
});

describe('sumCommits', () => {
  it('adds restricted (private) commits to the public commit count', () => {
    const total = sumCommits([bucket(100, 30, []), bucket(50, 20, [])]);
    expect(total).toBe(200);
  });

  it('returns zero for empty input', () => {
    expect(sumCommits([])).toBe(0);
  });
});

describe('mergeDays', () => {
  it('dedupes boundary days by keeping the larger count and sorts by date', () => {
    const days = mergeDays([
      bucket(0, 0, [
        ['2026-01-02', 1],
        ['2026-01-03', 2],
      ]),
      bucket(0, 0, [
        ['2026-01-03', 5],
        ['2026-01-04', 0],
      ]),
      bucket(0, 0, [['2026-01-01', 3]]),
    ]);
    expect(days.map((d) => [d.date, d.count])).toEqual([
      ['2026-01-01', 3],
      ['2026-01-02', 1],
      ['2026-01-03', 5],
      ['2026-01-04', 0],
    ]);
  });
});

describe('currentStreak', () => {
  const days = (counts: number[]): ContributionDay[] =>
    counts.map((count, i) => ({
      date: `2026-01-${String(i + 1).padStart(2, '0')}`,
      count,
      level: count > 0 ? 'FIRST_QUARTILE' : 'NONE',
    }));

  it('counts back from today when today has contributions', () => {
    expect(currentStreak(days([1, 0, 2, 3, 4]))).toBe(3);
  });

  it('counts back from yesterday when today is still 0', () => {
    expect(currentStreak(days([0, 1, 1, 0]))).toBe(2);
  });

  it('is 0 when both today and yesterday are 0', () => {
    expect(currentStreak(days([5, 0, 0]))).toBe(0);
  });
});

describe('aggregateLanguages', () => {
  it('combines bytes for the same language across repos and sorts by bytes desc', () => {
    const result = aggregateLanguages([
      repo('a', false, [
        ['TypeScript', 1000, '#3178c6'],
        ['Go', 500, '#00ADD8'],
      ]),
      repo('b', false, [
        ['TypeScript', 200, '#3178c6'],
        ['Python', 800, '#3572A5'],
      ]),
    ]);
    expect(result.map((l) => l.name)).toEqual(['TypeScript', 'Python', 'Go']);
    expect(result[0]?.bytes).toBe(1200);
    expect(result[1]?.bytes).toBe(800);
    expect(result[2]?.bytes).toBe(500);
  });

  it('preserves null colors when no repo carries one', () => {
    const result = aggregateLanguages([repo('a', false, [['Rare', 100, null]])]);
    expect(result[0]?.color).toBeNull();
  });

  it('fills in a color from any repo that provides one', () => {
    const result = aggregateLanguages([
      repo('a', false, [['Lang', 100, null]]),
      repo('b', false, [['Lang', 50, '#abcdef']]),
    ]);
    expect(result[0]?.color).toBe('#abcdef');
  });
});

describe('yearWindows', () => {
  it('produces consecutive 1-year windows from join to now', () => {
    const join = new Date('2023-04-15T00:00:00Z');
    const now = new Date('2026-04-15T00:00:00Z');
    const windows = yearWindows(join, now);
    expect(windows.length).toBe(3);
    expect(windows[0]?.from.toISOString()).toBe('2023-04-15T00:00:00.000Z');
    expect(windows[0]?.to.toISOString()).toBe('2024-04-15T00:00:00.000Z');
    expect(windows[2]?.to.toISOString()).toBe('2026-04-15T00:00:00.000Z');
  });

  it('truncates the final window to "now"', () => {
    const join = new Date('2023-04-15T00:00:00Z');
    const now = new Date('2024-08-01T00:00:00Z');
    const windows = yearWindows(join, now);
    expect(windows.length).toBe(2);
    expect(windows[1]?.to.toISOString()).toBe('2024-08-01T00:00:00.000Z');
  });

  it('returns at least one window when joined this year', () => {
    const join = new Date('2026-01-01T00:00:00Z');
    const now = new Date('2026-05-05T00:00:00Z');
    const windows = yearWindows(join, now);
    expect(windows.length).toBe(1);
  });
});
