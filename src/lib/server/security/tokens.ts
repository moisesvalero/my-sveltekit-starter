import crypto from 'node:crypto';

function resolveTokenSecret(explicitSecret?: string): string {
  const resolved = explicitSecret?.trim() || process.env.BETTER_AUTH_SECRET?.trim();
  if (!resolved || resolved.length < 16) {
    throw new Error('BETTER_AUTH_SECRET must be configured (>= 16 chars) to sign/verify tokens');
  }
  return resolved;
}

export function createUnsubscribeToken(email: string, secret?: string): string {
  const normalizedEmail = email.toLowerCase().trim();
  if (!normalizedEmail) {
    throw new Error('Email is required to generate an unsubscribe token');
  }

  const resolvedSecret = resolveTokenSecret(secret);
  return crypto.createHmac('sha256', resolvedSecret).update(normalizedEmail).digest('hex');
}

export function verifyUnsubscribeToken(email: string, token: string, secret?: string): boolean {
  const normalizedEmail = email.toLowerCase().trim();
  if (!normalizedEmail || !token) {
    return false;
  }

  const expected = createUnsubscribeToken(normalizedEmail, secret);
  const tokenBuf = Buffer.from(token, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');

  if (tokenBuf.length !== expectedBuf.length) {
    return false;
  }

  try {
    return crypto.timingSafeEqual(tokenBuf, expectedBuf);
  } catch {
    return false;
  }
}
