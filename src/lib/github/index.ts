/**
 * Entry point for the github layer. Orchestrates the queries and returns
 * a fully-formed `Stats` domain value. This is the only function the
 * route handler imports from `lib/github`.
 */

import { GitHubError } from '../domain/errors.js';
import type { Stats } from '../domain/stats.js';
import { getEnv } from '../env.js';
import { log, timed } from '../log.js';
import {
  aggregateLanguages,
  type ContributionsBucket,
  currentStreak,
  mergeDays,
  sumCommits,
  yearWindows,
} from './aggregate.js';
import { graphql } from './client.js';
import { CONTRIBUTIONS_QUERY, COUNTS_QUERY, USER_QUERY } from './queries.js';
import { ContributionsResponse, CountsResponse, UserQueryResponse } from './schemas.js';

export async function fetchStats(options: { publicLangsOnly: boolean }): Promise<Stats> {
  const { githubUsername } = getEnv();

  const userJson = await timed('github.user', () =>
    graphql<unknown>(USER_QUERY, { login: githubUsername }),
  );
  const userParsed = UserQueryResponse.safeParse(userJson);
  if (!userParsed.success) {
    throw new GitHubError('user query schema mismatch');
  }
  if (userParsed.data.errors && userParsed.data.errors.length > 0) {
    log.error('github.user.errors', {
      messages: userParsed.data.errors.map((e) => e.message),
    });
    throw new GitHubError('user query returned errors');
  }
  if (!userParsed.data.data.user) {
    throw new GitHubError('user not found');
  }

  const userData = userParsed.data.data.user;
  const repos = userData.repositories.nodes;
  const joinedAt = new Date(userData.createdAt);
  if (Number.isNaN(joinedAt.getTime())) {
    throw new GitHubError('invalid createdAt from github');
  }

  const now = new Date();
  const windows = yearWindows(joinedAt, now);

  const [buckets, counts] = await Promise.all([
    Promise.all(
      windows.map(async (w, idx) => {
        const json = await timed(`github.contributions[${idx}]`, () =>
          graphql<unknown>(CONTRIBUTIONS_QUERY, {
            login: githubUsername,
            from: w.from.toISOString(),
            to: w.to.toISOString(),
          }),
        );
        const parsed = ContributionsResponse.safeParse(json);
        if (!parsed.success) throw new GitHubError('contributions schema mismatch');
        if (parsed.data.errors && parsed.data.errors.length > 0) {
          log.error('github.contributions.errors', {
            idx,
            messages: parsed.data.errors.map((e) => e.message),
          });
          throw new GitHubError('contributions query returned errors');
        }
        if (!parsed.data.data.user) throw new GitHubError('user disappeared between queries');
        return parsed.data.data.user.contributionsCollection;
      }),
    ) as Promise<ContributionsBucket[]>,
    (async () => {
      const json = await timed('github.counts', () =>
        graphql<unknown>(COUNTS_QUERY, {
          prSearch: `author:${githubUsername} type:pr`,
          issueSearch: `author:${githubUsername} type:issue`,
        }),
      );
      const parsed = CountsResponse.safeParse(json);
      if (!parsed.success) throw new GitHubError('counts schema mismatch');
      if (parsed.data.errors && parsed.data.errors.length > 0) {
        log.error('github.counts.errors', {
          messages: parsed.data.errors.map((e) => e.message),
        });
        throw new GitHubError('counts query returned errors');
      }
      return parsed.data.data;
    })(),
  ]);

  const commits = sumCommits(buckets);
  const languageRepos = options.publicLangsOnly ? repos.filter((repo) => !repo.isPrivate) : repos;
  const languages = aggregateLanguages(languageRepos);
  const days = mergeDays(buckets);

  // Start the heatmap on the Sunday 25 weeks before the last day, so it
  // shows 26 columns like GitHub's own graph.
  const lastDay = new Date(`${days.at(-1)?.date}T00:00:00Z`);
  const heatmapStart = new Date(lastDay);
  heatmapStart.setUTCDate(lastDay.getUTCDate() - lastDay.getUTCDay() - 25 * 7);
  const heatmapStartDate = heatmapStart.toISOString().slice(0, 10);
  const recentDays = days.filter((d) => d.date >= heatmapStartDate);

  return {
    username: githubUsername,
    totalCommits: commits,
    totalPRs: counts.prs.issueCount,
    totalIssues: counts.issues.issueCount,
    currentStreak: currentStreak(days),
    recentDays,
    languages,
  };
}
