import type { Locale } from '@/types';

const DEFAULT_WPM = 200;

/**
 * Computes reading time in minutes from Markdown text for English and Arabic (~200 wpm).
 * Strips fenced code markers and markdown punctuation so counts stay realistic.
 */
export function calculateReadingTimeMinutes(
  markdown: string,
  wordsPerMinute = DEFAULT_WPM
): number {
  const safeWpm = wordsPerMinute > 0 ? wordsPerMinute : DEFAULT_WPM;
  const cleaned = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~|-]+/g, ' ')
    .trim();

  if (!cleaned) return 1;
  const words = cleaned.split(/\s+/).filter(Boolean);
  return Math.max(1, Math.ceil(words.length / safeWpm));
}

/** Generates a deterministic Unicode-safe anchor id for headings (EN & AR). */
export function slugifyHeading(text: string): string {
  const slug = text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return slug || 'section';
}

/**
 * Validates a `?tag=` query parameter against the known canonical tag list.
 * Returns the canonical tag from `allowedTags`, or `null` (never reflects raw input).
 */
export function resolveSafeTagParam(
  rawTag: string | string[] | undefined,
  allowedTags: readonly string[]
): string | null {
  const candidate = Array.isArray(rawTag) ? rawTag[0] : rawTag;
  const trimmed = candidate?.trim().toLowerCase();
  if (!trimmed) return null;
  const match = allowedTags.find((tag) => tag.trim().toLowerCase() === trimmed);
  return match ?? null;
}

/** Formats an ISO date string in the active locale using UTC to avoid hydration drift. */
export function formatPostDate(isoDate: string, locale: Locale): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/** Escapes XML special characters for safe RSS 2.0 generation. */
export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export interface RssFeedItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  categories?: string[];
}

export interface BuildRssOptions {
  title: string;
  description: string;
  siteUrl: string;
  feedUrl: string;
  language: string;
  items: RssFeedItem[];
}

/** Builds a valid, XML-escaped RSS 2.0 feed document. */
export function buildRssXml({
  title,
  description,
  siteUrl,
  feedUrl,
  language,
  items,
}: BuildRssOptions): string {
  const itemNodes = items
    .map((item) => {
      const date = new Date(item.pubDate);
      const rfcDate = Number.isNaN(date.getTime())
        ? new Date(0).toUTCString()
        : date.toUTCString();
      const categories = (item.categories ?? [])
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join('\n');

      return [
        '    <item>',
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(item.link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(item.link)}</guid>`,
        `      <pubDate>${escapeXml(rfcDate)}</pubDate>`,
        `      <description>${escapeXml(item.description)}</description>`,
        ...(categories ? [categories] : []),
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(title)}</title>`,
    `    <link>${escapeXml(siteUrl)}</link>`,
    `    <description>${escapeXml(description)}</description>`,
    `    <language>${escapeXml(language)}</language>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    itemNodes,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}
