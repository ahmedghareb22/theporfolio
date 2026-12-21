import type { Experience, Locale } from '@/types';

const YEAR_MONTH_RE = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** Converts an ISO `YYYY-MM` string to a monotonic integer month index. */
export function parseYearMonth(value: string): number {
  const match = YEAR_MONTH_RE.exec(value);
  if (!match) {
    throw new Error(`Invalid year-month value "${value}". Expected YYYY-MM.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  return year * 12 + (month - 1);
}

/** Compares two ISO `YYYY-MM` strings chronologically. */
export function compareYearMonth(a: string, b: string): number {
  return parseYearMonth(a) - parseYearMonth(b);
}

/** Returns the current UTC `YYYY-MM` string. */
export function getCurrentYearMonth(now: Date = new Date()): string {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/** Sorts experiences with present roles first, then most recent endDate/startDate, then order. */
export function sortExperiences<T extends Pick<Experience, 'startDate' | 'endDate' | 'order'>>(
  items: readonly T[]
): T[] {
  return [...items].sort((a, b) => {
    const aCurrent = a.endDate === null;
    const bCurrent = b.endDate === null;
    if (aCurrent !== bCurrent) {
      return aCurrent ? -1 : 1;
    }

    if (a.endDate !== null && b.endDate !== null) {
      const endDiff = compareYearMonth(b.endDate, a.endDate);
      if (endDiff !== 0) return endDiff;
    }

    const startDiff = compareYearMonth(b.startDate, a.startDate);
    if (startDiff !== 0) return startDiff;

    return a.order - b.order;
  });
}

/**
 * Computes total inclusive months of experience across entries while merging
 * overlapping or adjacent ranges so months are never double-counted.
 */
export function computeTotalExperienceMonths(
  items: readonly Pick<Experience, 'startDate' | 'endDate'>[],
  now: Date = new Date()
): number {
  if (items.length === 0) return 0;

  const currentIdx = parseYearMonth(getCurrentYearMonth(now));
  const intervals: Array<[number, number]> = items.map((item) => {
    const startIdx = parseYearMonth(item.startDate);
    const endIdx =
      item.endDate === null ? Math.max(startIdx, currentIdx) : parseYearMonth(item.endDate);
    return [startIdx, Math.max(startIdx, endIdx)];
  });

  intervals.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  let total = 0;
  let [curStart, curEnd] = intervals[0] ?? [0, -1];

  for (let i = 1; i < intervals.length; i += 1) {
    const next = intervals[i];
    if (!next) continue;
    const [nextStart, nextEnd] = next;
    if (nextStart <= curEnd + 1) {
      curEnd = Math.max(curEnd, nextEnd);
    } else {
      total += curEnd - curStart + 1;
      curStart = nextStart;
      curEnd = nextEnd;
    }
  }

  total += curEnd - curStart + 1;
  return Math.max(0, total);
}

/** Counts distinct technology names across hero skills and extra skills (case-insensitive). */
export function countDistinctTechnologies(
  heroSkillLabels: readonly string[],
  extraSkills: readonly string[]
): number {
  const unique = new Set<string>();
  for (const label of heroSkillLabels) {
    const normalized = label.trim().toLowerCase();
    if (normalized) unique.add(normalized);
  }
  for (const label of extraSkills) {
    const normalized = label.trim().toLowerCase();
    if (normalized) unique.add(normalized);
  }
  return unique.size;
}

/** Formats an ISO `YYYY-MM` date string in the active locale using UTC to prevent drift. */
export function formatYearMonth(value: string, locale: Locale): string {
  const match = YEAR_MONTH_RE.exec(value);
  if (!match) return value;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const date = new Date(Date.UTC(year, month - 1, 1));
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/** Resolves a company name that may be either a plain string or localized text. */
export function resolveCompanyName(
  company: Experience['company'],
  locale: Locale
): string {
  return typeof company === 'string' ? company : company[locale];
}
