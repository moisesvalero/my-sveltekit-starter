import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

import { getPaymentConfig } from '$lib/server/payments/config';
import { grantPurchaseCredits } from '$lib/server/payments/credits';
import { verifyStripeWebhookSignature } from '$lib/server/payments/webhook-verify';
import { recordAuditLog } from '$lib/server/security/audit';

interface StripeCheckoutSession {
  id?: string;
  payment_intent?: string | null;
  payment_status?: string;
  amount_total?: number | null;
  currency?: string | null;
  metadata?: Record<string, string | undefined>;
}

interface StripeWebhookPayload {
  type?: string;
  data?: {
    object?: StripeCheckoutSession;
  };
}

export const POST: RequestHandler = async ({ request }) => {
  const secret = getPaymentConfig().stripe.webhookSecret;
  if (!secret) {
    return json({ error: 'Stripe webhook secret not configured' }, { status: 500 });
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return json({ error: 'Missing stripe-signature header' }, { status: 400 });
  }

  const rawBody = await request.text();

  if (!verifyStripeWebhookSignature(rawBody, signature, secret)) {
    return json({ error: 'Invalid stripe-signature header' }, { status: 403 });
  }

  let payload: StripeWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as StripeWebhookPayload;
  } catch {
    return json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  try {
    if (payload.type === 'checkout.session.completed') {
      const session = payload.data?.object;
      const isPaid = session?.payment_status === 'paid';
      const userId = session?.metadata?.userId?.trim() ?? '';
      const credits = Number(session?.metadata?.credits ?? 0);
      const paymentIntentId = session?.payment_intent || session?.id || '';

      if (isPaid && userId && paymentIntentId && Number.isSafeInteger(credits) && credits > 0) {
        const result = await grantPurchaseCredits({
          userId,
          provider: 'STRIPE',
          paymentIntentId,
          productId: session?.metadata?.packId || 'stripe-checkout',
          priceId: session?.metadata?.priceId || 'stripe-one-time',
          amountPaidInCents: session?.amount_total ?? 0,
          currency: session?.currency ?? 'usd',
          credits,
          description: `Stripe checkout session: ${session?.id || paymentIntentId}`,
          metadata: { sessionId: session?.id }
        });

        if (!result.duplicated) {
          await recordAuditLog({
            userId,
            action: 'credits.purchase',
            entity: 'Purchase',
            entityId: paymentIntentId,
            metadata: { provider: 'STRIPE', credits }
          });
        }
      }
    }

    return json({ received: true });
  } catch (err) {
    console.error('Stripe webhook processing error:', err);
    return json({ error: 'Webhook handler failed' }, { status: 500 });
  }
};
