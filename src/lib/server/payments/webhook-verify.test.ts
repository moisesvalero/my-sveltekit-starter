import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  verifyPolarWebhookEvent,
  verifyStripeWebhookSignature,
  WebhookVerificationError
} from './webhook-verify';

function signStripe(payload: string, secret: string, timestamp: number): string {
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${payload}`, 'utf8')
    .digest('hex');
  return `t=${timestamp},v1=${sig}`;
}

describe('webhook signature verification', () => {
  const secret = 'whsec_test_super_secret_1234567890';
  const payload = JSON.stringify({
    type: 'checkout.session.completed',
    data: { object: { id: 'cs_test_1', payment_status: 'paid' } }
  });

  it('accepts valid Stripe signatures within timestamp tolerance', () => {
    const now = 1_750_000_000;
    const header = signStripe(payload, secret, now - 30);
    expect(verifyStripeWebhookSignature(payload, header, secret, 300, now)).toBe(true);
  });

  it('accepts Stripe signature rotation with multiple v1 values', () => {
    const now = 1_750_000_000;
    const validSig = crypto
      .createHmac('sha256', secret)
      .update(`${now}.${payload}`, 'utf8')
      .digest('hex');
    const header = `t=${now},v1=${'0'.repeat(64)},v1=${validSig}`;
    expect(verifyStripeWebhookSignature(payload, header, secret, 300, now)).toBe(true);
  });

  it('rejects tampered payloads, wrong secrets, expired timestamps, or malformed headers', () => {
    const now = 1_750_000_000;
    const header = signStripe(payload, secret, now);

    expect(verifyStripeWebhookSignature(`${payload} `, header, secret, 300, now)).toBe(false);
    expect(verifyStripeWebhookSignature(payload, header, 'wrong_secret', 300, now)).toBe(false);
    expect(verifyStripeWebhookSignature(payload, header, secret, 300, now + 600)).toBe(false);
    expect(verifyStripeWebhookSignature(payload, 'v1=abc', secret, 300, now)).toBe(false);
    expect(
      verifyStripeWebhookSignature(payload, 't=notanumber,v1=deadbeef', secret, 300, now)
    ).toBe(false);
    const validSig = crypto
      .createHmac('sha256', secret)
      .update(`${now}.${payload}`, 'utf8')
      .digest('hex');
    expect(
      verifyStripeWebhookSignature(payload, `t=${now},v1=${validSig}f`, secret, 300, now)
    ).toBe(false);
  });

  it('rejects Polar webhooks with missing or invalid standardwebhooks signatures', () => {
    const headers = new Headers({
      'webhook-id': 'msg_123',
      'webhook-timestamp': String(Math.floor(Date.now() / 1000)),
      'webhook-signature': 'v1,invalid-signature'
    });

    expect(() =>
      verifyPolarWebhookEvent(
        JSON.stringify({ type: 'order.paid', data: {} }),
        headers,
        'polar_wh_secret_test'
      )
    ).toThrow(WebhookVerificationError);
  });
});
