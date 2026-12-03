import { describe, expect, it } from 'vitest';
import { isAiBot } from './bots';

describe('isAiBot detection', () => {
  it('detects genuine AI crawlers', () => {
    expect(
      isAiBot(
        'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)'
      )
    ).toBe(true);
    expect(isAiBot('Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)')).toBe(true);
    expect(isAiBot('PerplexityBot/1.0 (+https://perplexity.ai/perplexitybot)')).toBe(true);
    expect(isAiBot('Applebot-Extended/0.1')).toBe(true);
  });

  it('does NOT treat traditional search engines as AI bots to prevent de-indexing HTML pages', () => {
    expect(
      isAiBot('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)')
    ).toBe(false);
    expect(isAiBot('Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)')).toBe(
      false
    );
    expect(
      isAiBot(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)'
      )
    ).toBe(false);
  });

  it('handles null or empty UA gracefully', () => {
    expect(isAiBot(null)).toBe(false);
    expect(isAiBot('')).toBe(false);
  });
});
