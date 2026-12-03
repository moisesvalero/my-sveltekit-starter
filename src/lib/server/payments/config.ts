import { env } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';

export function getPaymentConfig() {
  return {
    provider: env.PAYMENT_PROVIDER || 'polar',
    polar: {
      accessToken: env.POLAR_ACCESS_TOKEN || '',
      webhookSecret: env.POLAR_WEBHOOK_SECRET || '',
      server: env.POLAR_SERVER || 'sandbox'
    },
    stripe: {
      secretKey: env.STRIPE_SECRET_KEY || '',
      webhookSecret: env.STRIPE_WEBHOOK_SECRET || '',
      publishableKey: publicEnv.PUBLIC_STRIPE_PUBLISHABLE_KEY || ''
    }
  };
}
