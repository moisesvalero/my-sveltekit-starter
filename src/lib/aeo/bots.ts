/**
 * AI crawler User-Agent patterns (Dualmark registry + common AI crawlers).
 * Traditional search engines (Googlebot, bingbot, Applebot) are explicitly excluded
 * so HTML pages are never served as `text/markdown` with `X-Robots-Tag: noindex`.
 */
const AI_BOT_UA_PATTERNS = [
  'GPTBot',
  'ChatGPT-User',
  'OAI-SearchBot',
  'ClaudeBot',
  'Claude-Web',
  'anthropic-ai',
  'Google-Extended',
  'Applebot-Extended',
  'PerplexityBot',
  'CCBot',
  'Bytespider',
  'cohere-ai',
  'FacebookBot',
  'Amazonbot',
  'YouBot',
  'Diffbot',
  'DuckAssistBot',
  'meta-externalagent',
  'ImagesiftBot',
  'Omgilibot'
] as const;

/** True when User-Agent looks like a known AI / GEO crawler (never Googlebot/bingbot/Applebot). */
export function isAiBot(userAgent: string | null): boolean {
  if (!userAgent) return false;
  const ua = userAgent.toLowerCase();
  return AI_BOT_UA_PATTERNS.some((pattern) => ua.includes(pattern.toLowerCase()));
}
