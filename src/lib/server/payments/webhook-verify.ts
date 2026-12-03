import crypto from 'node:crypto';
import { validateEvent, WebhookVerificationError } from '@polar-sh/sdk/webhooks';

const DEFAULT_STRIPE_TOLERANCE_SECONDS = 300;

export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string,
  secret: string,
  toleranceSeconds = DEFAULT_STRIPE_TOLERANCE_SECONDS,
  nowSeconds = Math.floor(Date.now() / 1000)
): boolean {
  if (!rawBody || !signatureHeader || !secret) {
    return false;
  }

  let timestamp: number | null = null;
  const signatures: string[] = [];

  for (const part of signatureHeader.split(',')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const value = part.slice(eqIndex + 1).trim();
    if (!value) continue;

    if (key === 't') {
      const parsed = Number(value);
      if (Number.isSafeInteger(parsed) && parsed > 0) {
        timestamp = parsed;
      }
    } else if (key === 'v1') {
      signatures.push(value);
    }
  }

  if (timestamp === null || signatures.length === 0) {
    return false;
  }

  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) {
    return false;
  }

  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${rawBody}`, 'utf8')
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');

  for (const sig of signatures) {
    if (sig.length !== expectedHex.length || !/^[0-9a-f]+$/i.test(sig)) continue;
    const sigBuf = Buffer.from(sig, 'hex');
    if (sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return true;
    }
  }

  return false;
}

export function verifyPolarWebhookEvent(
  rawBody: string,
  headers: Headers,
  secret: string
): ReturnType<typeof validateEvent> {
  const headerMap: Record<string, string> = {};
  headers.forEach((value, key) => {
    headerMap[key.toLowerCase()] = value;
  });
  return validateEvent(rawBody, headerMap, secret);
}

export { WebhookVerificationError };
