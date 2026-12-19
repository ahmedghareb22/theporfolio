const CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const BIDI_OVERRIDE_REGEX = /[\u202A-\u202E\u2066-\u2069]/g;
const MULTI_SPACE_REGEX = /[ \t]{2,}/g;
const MULTI_NEWLINE_REGEX = /\n{3,}/g;

const DANGEROUS_BLOCK_TAGS_REGEX =
  /<\s*(script|style|iframe|object|embed|svg|math|form|input|textarea|select|button|meta|link|base)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;
const DANGEROUS_SELF_CLOSING_REGEX =
  /<\s*(script|style|iframe|object|embed|svg|math|form|input|meta|link|base)[^>]*\/?\s*>/gi;
const EVENT_HANDLER_ATTR_REGEX = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const INLINE_STYLE_ATTR_REGEX = /\s+style\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const UNSAFE_URI_ATTR_REGEX =
  /\s+(href|src|xlink:href|formaction)\s*=\s*(?:"\s*(?:javascript|vbscript|data):[^"]*"|'\s*(?:javascript|vbscript|data):[^']*'|(?:javascript|vbscript|data):[^\s>]*)/gi;

/**
 * Strips control characters and directional spoofing markers from plain-text inputs.
 */
export function sanitizePlainText(input: string): string {
  return input
    .replace(CONTROL_CHARS_REGEX, '')
    .replace(BIDI_OVERRIDE_REGEX, '')
    .replace(/\r\n?/g, '\n')
    .replace(MULTI_SPACE_REGEX, ' ')
    .replace(MULTI_NEWLINE_REGEX, '\n\n')
    .trim();
}

export function sanitizeEmail(email: string): string {
  return sanitizePlainText(email).toLowerCase();
}

/**
 * Sanitizes HTML strings before any future rich rendering.
 * Prefer rendering Markdown via react-markdown instead of raw HTML whenever possible.
 */
export function sanitizeHtml(html: string): string {
  return html
    .replace(DANGEROUS_BLOCK_TAGS_REGEX, '')
    .replace(DANGEROUS_SELF_CLOSING_REGEX, '')
    .replace(EVENT_HANDLER_ATTR_REGEX, '')
    .replace(INLINE_STYLE_ATTR_REGEX, '')
    .replace(UNSAFE_URI_ATTR_REGEX, '');
}

const ALLOWED_EXTERNAL_PROTOCOLS = new Set(['https:', 'http:', 'mailto:']);

export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}
