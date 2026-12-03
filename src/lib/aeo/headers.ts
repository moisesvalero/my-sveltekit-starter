import { estimateMarkdownTokens } from './tokens';

export const AEO_VERSION = '1.0';

function appendVaryValue(headers: Headers, value: string): void {
  const existing = headers.get('Vary');
  if (!existing) {
    headers.set('Vary', value);
    return;
  }
  const currentValues = existing
    .split(',')
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);
  const additions = value
    .split(',')
    .map((v) => v.trim())
    .filter((v) => v && !currentValues.includes(v.toLowerCase()));

  if (additions.length > 0) {
    headers.set('Vary', `${existing}, ${additions.join(', ')}`);
  }
}

/** Headers for markdown twin responses (Dualmark / acceptmarkdown conventions). */
export function markdownTwinHeaders(
  body: string,
  options: { cacheControl?: string; vary?: string } = {}
): Headers {
  return new Headers({
    'Content-Type': 'text/markdown; charset=utf-8',
    'X-Markdown-Tokens': String(estimateMarkdownTokens(body)),
    'X-Robots-Tag': 'noindex',
    'X-AEO-Version': AEO_VERSION,
    Vary: options.vary ?? 'Accept, Accept-Language, Cookie',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': options.cacheControl ?? 'private, no-cache'
  });
}

/** Append discovery + caching headers on HTML responses that have a markdown twin. */
export function appendHtmlAeoHeaders(headers: Headers, markdownTwinUrl: string): void {
  appendVaryValue(headers, 'Accept, User-Agent');
  headers.append('Link', `<${markdownTwinUrl}>; rel="alternate"; type="text/markdown"`);
}
