import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

import { getPaymentConfig } from '$lib/server/payments/config';
import { grantPurchaseCredits } from '$lib/server/payments/credits';
import {
  verifyPolarWebhookEvent,
  WebhookVerificationError
} from '$lib/server/payments/webhook-verify';
import { recordAuditLog } from '$lib/server/security/audit';

export const POST: RequestHandler = async ({ request }) => {
  const secret = getPaymentConfig().polar.webhookSecret;
  if (!secret) {
    return json({ error: 'Webhook secret not configured' }, { status: 500 });
  }

  const rawBody = await request.text();

  let event: ReturnType<typeof verifyPolarWebhookEvent>;
  try {
    event = verifyPolarWebhookEvent(rawBody, request.headers, secret);
  } catch (err) {
    if (err instanceof WebhookVerificationError) {
      return json({ error: 'Invalid webhook signature' }, { status: 403 });
    }
    return json({ error: 'Invalid webhook payload' }, { status: 400 });
  }

  try {
    if (event.type === 'order.paid') {
      const order = event.data;
      const metadata = order.metadata ?? {};
      const userId = typeof metadata.userId === 'string' ? metadata.userId.trim() : '';
      const creditsGranted = Number(metadata.credits ?? 0);

      if (userId && Number.isSafeInteger(creditsGranted) && creditsGranted > 0) {
        const result = await grantPurchaseCredits({
          userId,
          provider: 'POLAR',
          paymentIntentId: order.id,
          productId: order.productId ?? 'polar-order',
          priceId: order.subscriptionId ?? order.productId ?? 'polar-one-time',
          amountPaidInCents: order.totalAmount ?? 0,
          currency: order.currency ?? 'usd',
          credits: creditsGranted,
          description: `Polar order: ${order.id}`,
          metadata: { orderId: order.id }
        });

        if (!result.duplicated) {
          await recordAuditLog({
            userId,
            action: 'credits.purchase',
            entity: 'Purchase',
            entityId: order.id,
            metadata: { provider: 'POLAR', credits: creditsGranted }
          });
        }
      }
    }

    return json({ received: true });
  } catch (err) {
    console.error('Polar webhook processing error:', err);
    return json({ error: 'Webhook handler failed' }, { status: 500 });
  }
};
