/**
 * Splits text strictly on whitespace so script shaping (such as Arabic cursive
 * letter joins) is never broken across separate inline elements.
 */
export function splitWords(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  return trimmed.split(/\s+/);
}
