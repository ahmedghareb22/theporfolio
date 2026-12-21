import { isSafeExternalUrl } from '@/lib/sanitize';
import { resolveSupabaseImageConfig } from '@/lib/security/csp';

export const ALLOWED_MARKDOWN_ELEMENTS = [
  'h2',
  'h3',
  'h4',
  'p',
  'a',
  'ul',
  'ol',
  'li',
  'blockquote',
  'code',
  'pre',
  'strong',
  'em',
  'del',
  'hr',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'img',
  'br',
] as const;

export function safeMarkdownUrlTransform(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed;
  return isSafeExternalUrl(trimmed) ? trimmed : '';
}

export function isAllowedMarkdownImageSrc(rawSrc: string): boolean {
  const src = rawSrc.trim();
  if (src.startsWith('/') && !src.startsWith('//')) return true;
  const { origin: supabaseOrigin } = resolveSupabaseImageConfig();
  if (!supabaseOrigin) return false;
  try {
    const parsed = new URL(src);
    return parsed.protocol === 'https:' && parsed.origin === supabaseOrigin;
  } catch {
    return false;
  }
}
