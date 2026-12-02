/**
 * Pure aggregation helpers. No I/O, no env access — these are tested in
 * isolation. They turn raw GraphQL response data into domain values.
 */

import type { ContributionDay, LanguageStat } from '../domain/stats.js';
import type { ContributionDayData, RepoNodeData } from './schemas.js';

export interface ContributionsBucket {
  readonly totalCommitContributions: number;
  readonly restrictedContributionsCount: number;
  readonly contributionCalendar: {
    readonly weeks: ReadonlyArray<{
      readonly contributionDays: ReadonlyArray<ContributionDayData>;
    }>;
  };
}

/**
 * Sum commit contributions across all year buckets. Restricted (private)
 * commits are added so the card reflects total work, not just public.
 */
export function sumCommits(buckets: ReadonlyArray<ContributionsBucket>): number {
  let commits = 0;
  for (const b of buckets) {
    commits += b.totalCommitContributions + b.restrictedContributionsCount;
  }
  return commits;
}

/**
 * Flatten every bucket's calendar into one list sorted by date. A day on
 * the boundary between two year windows can appear in both; keep the
 * larger count.
 */
export function mergeDays(buckets: ReadonlyArray<ContributionsBucket>): ContributionDay[] {
  const byDate = new Map<string, ContributionDay>();
  for (const b of buckets) {
    for (const week of b.contributionCalendar.weeks) {
      for (const d of week.contributionDays) {
        const existing = byDate.get(d.date);
        if (!existing || d.contributionCount > existing.count) {
          byDate.set(d.date, {
            date: d.date,
            count: d.contributionCount,
            level: d.contributionLevel,
          });
        }
      }
    }
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Consecutive days with at least one contribution, counted back from the
 * last day. If the last day is still 0 we start from the day before, so a
 * timezone offset at the date boundary doesn't make the streak look broken.
 */
export function currentStreak(days: ReadonlyArray<ContributionDay>): number {
  let i = days.length - 1;
  if (days[i]?.count === 0) i -= 1;
  let streak = 0;
  while (i >= 0 && (days[i]?.count ?? 0) > 0) {
    streak += 1;
    i -= 1;
  }
  return streak;
}

/**
 * Aggregate language byte counts across the given repos. Returns the full
 * list sorted by bytes desc; the renderer decides how many to display.
 */
export function aggregateLanguages(repos: ReadonlyArray<RepoNodeData>): LanguageStat[] {
  const byName = new Map<string, { bytes: number; color: string | null }>();

  for (const repo of repos) {
    for (const edge of repo.languages.edges) {
      const existing = byName.get(edge.node.name);
      if (existing) {
        existing.bytes += edge.size;
        if (existing.color === null && edge.node.color) existing.color = edge.node.color;
      } else {
        byName.set(edge.node.name, {
          bytes: edge.size,
          color: edge.node.color,
        });
      }
    }
  }

  return Array.from(byName.entries())
    .map(([name, v]) => ({ name, bytes: v.bytes, color: v.color }))
    .sort((a, b) => b.bytes - a.bytes);
}

/**
 * Build the year windows used to issue contributionsCollection queries.
 * GitHub limits each bucket to a 1-year window; the user's createdAt
 * sets the lower bound and now() the upper.
 */
export function yearWindows(joinedAt: Date, now: Date): Array<{ from: Date; to: Date }> {
  const windows: Array<{ from: Date; to: Date }> = [];
  let cursor = new Date(joinedAt);
  while (cursor < now) {
    const next = new Date(cursor);
    next.setUTCFullYear(next.getUTCFullYear() + 1);
    const to = next < now ? next : now;
    windows.push({ from: new Date(cursor), to: new Date(to) });
    cursor = next;
  }
  return windows;
}
