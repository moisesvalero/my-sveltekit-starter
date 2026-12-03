import { beforeEach, describe, expect, it } from 'vitest';

import { checkRateLimit, getClientIp, resetRateLimitStore } from './rate-limit';
import { createUnsubscribeToken, verifyUnsubscribeToken } from './tokens';

describe('security utilities in SvelteKit', () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it('extracts client IP with proxy hop consideration and x-real-ip fallback', () => {
    const req = new Request('http://localhost', {
      headers: {
        'x-forwarded-for': '203.0.113.195, 70.41.3.18, 150.172.238.178'
      }
    });
    expect(getClientIp(req, 1)).toBe('150.172.238.178');

    const realIpReq = new Request('http://localhost', {
      headers: { 'x-real-ip': '198.51.100.7' }
    });
    expect(getClientIp(realIpReq)).toBe('198.51.100.7');
  });

  it('handles rate limiting properly', () => {
    const key = `test-svelte-ip-${Date.now()}`;
    const first = checkRateLimit(key, { limit: 2, windowMs: 10000 });
    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);

    const second = checkRateLimit(key, { limit: 2, windowMs: 10000 });
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);

    const third = checkRateLimit(key, { limit: 2, windowMs: 10000 });
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
  });

  it('creates and verifies HMAC unsubscribe tokens safely', () => {
    const email = 'user@example.com';
    const secret = 'test-secret-key-at-least-32-characters-long';
    const token = createUnsubscribeToken(email, secret);

    expect(typeof token).toBe('string');
    expect(token.length).toBe(64);

    expect(verifyUnsubscribeToken(email, token, secret)).toBe(true);
    expect(verifyUnsubscribeToken('  USER@example.com ', token, secret)).toBe(true);
    expect(verifyUnsubscribeToken('attacker@example.com', token, secret)).toBe(false);
    expect(verifyUnsubscribeToken(email, 'invalid-token', secret)).toBe(false);
    expect(verifyUnsubscribeToken(email, 'é'.repeat(64), secret)).toBe(false);
    expect(verifyUnsubscribeToken('', token, secret)).toBe(false);
    expect(() => createUnsubscribeToken('   ', secret)).toThrow();
  });

  it('rejects missing secret for unsubscribe tokens', () => {
    const prev = process.env.BETTER_AUTH_SECRET;
    delete process.env.BETTER_AUTH_SECRET;
    try {
      expect(() => createUnsubscribeToken('user@example.com')).toThrow();
    } finally {
      if (prev !== undefined) process.env.BETTER_AUTH_SECRET = prev;
    }
  });
});
