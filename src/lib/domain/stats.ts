/**
 * Domain types for the stats card. The `github` layer produces these,
 * the `card` layer consumes them. Nothing in here knows about SVG or
 * the GitHub API shape.
 */

export interface LanguageStat {
  readonly name: string;
  readonly bytes: number;
  /** GitHub's canonical language color, e.g. "#3178c6". `null` for languages without one. */
  readonly color: string | null;
}

export type ContributionLevel =
  | 'NONE'
  | 'FIRST_QUARTILE'
  | 'SECOND_QUARTILE'
  | 'THIRD_QUARTILE'
  | 'FOURTH_QUARTILE';

export interface ContributionDay {
  /** "YYYY-MM-DD" */
  readonly date: string;
  readonly count: number;
  readonly level: ContributionLevel;
}

export interface Stats {
  readonly username: string;
  readonly totalCommits: number;
  readonly totalPRs: number;
  readonly totalIssues: number;
  readonly currentStreak: number;
  /** Last 26 weeks, oldest first. The first day is a Sunday so the heatmap columns align. */
  readonly recentDays: ReadonlyArray<ContributionDay>;
  /** Top languages, descending by bytes. Trimmed to a manageable count by the aggregator. */
  readonly languages: ReadonlyArray<LanguageStat>;
}
