/**
 * en/ja string table for the card. No i18n library — the surface is too
 * small to justify one.
 */

export type Locale = 'en' | 'ja';

export const DEFAULT_LOCALE: Locale = 'en';

export interface Strings {
  readonly commits: string;
  readonly prs: string;
  readonly issues: string;
  readonly streak: string;
  readonly other: string;
  readonly errorTitle: string;
  readonly errorBody: string;
}

const TABLE: Record<Locale, Strings> = {
  en: {
    commits: 'Commits',
    prs: 'PRs',
    issues: 'Issues',
    streak: 'Day Streak',
    other: 'Other',
    errorTitle: 'GITHUB · ACTIVITY',
    errorBody: 'Stats temporarily unavailable',
  },
  ja: {
    commits: 'コミット',
    prs: 'プルリクエスト',
    issues: 'イシュー',
    streak: '連続日数',
    other: 'その他',
    errorTitle: 'GITHUB · アクティビティ',
    errorBody: '統計を取得できませんでした',
  },
};

export function strings(locale: Locale): Strings {
  return TABLE[locale];
}

const numberFormatter = new Intl.NumberFormat('en-US');

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}
