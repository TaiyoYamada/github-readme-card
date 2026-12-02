/**
 * Zod schemas for GitHub GraphQL responses. We treat the response as
 * untrusted input and parse it before the aggregator sees it.
 */

import { z } from 'zod';

const LanguageEdge = z.object({
  size: z.number().int().nonnegative(),
  node: z.object({
    name: z.string().min(1),
    color: z.string().nullable(),
  }),
});

const ContributionDay = z.object({
  date: z.string().min(1),
  contributionCount: z.number().int().nonnegative(),
  contributionLevel: z.enum([
    'NONE',
    'FIRST_QUARTILE',
    'SECOND_QUARTILE',
    'THIRD_QUARTILE',
    'FOURTH_QUARTILE',
  ]),
});

const RepoNode = z.object({
  name: z.string(),
  isArchived: z.boolean(),
  isPrivate: z.boolean(),
  languages: z.object({
    edges: z.array(LanguageEdge),
  }),
});

export const UserQueryResponse = z.object({
  data: z.object({
    user: z
      .object({
        createdAt: z.string().min(1),
        repositories: z.object({
          nodes: z.array(RepoNode),
        }),
      })
      .nullable(),
  }),
  errors: z.array(z.object({ message: z.string() })).optional(),
});

export const ContributionsResponse = z.object({
  data: z.object({
    user: z
      .object({
        contributionsCollection: z.object({
          totalCommitContributions: z.number().int().nonnegative(),
          restrictedContributionsCount: z.number().int().nonnegative(),
          contributionCalendar: z.object({
            weeks: z.array(z.object({ contributionDays: z.array(ContributionDay) })),
          }),
        }),
      })
      .nullable(),
  }),
  errors: z.array(z.object({ message: z.string() })).optional(),
});

export const CountsResponse = z.object({
  data: z.object({
    prs: z.object({ issueCount: z.number().int().nonnegative() }),
    issues: z.object({ issueCount: z.number().int().nonnegative() }),
  }),
  errors: z.array(z.object({ message: z.string() })).optional(),
});

export type RepoNodeData = z.infer<typeof RepoNode>;
export type ContributionDayData = z.infer<typeof ContributionDay>;
