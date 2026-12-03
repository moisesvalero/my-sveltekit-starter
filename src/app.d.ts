declare global {
  namespace App {
    interface Locals {
      user: import('$lib/server/auth').User | null;
      session: import('$lib/server/auth').Session | null;
      locale?: import('$lib/i18n/site-locale').SiteLocale;
    }
  }
}

declare module '$env/static/public' {
  export const PUBLIC_SITE_URL: string;
  export const PUBLIC_SENTRY_DSN: string;
  export const PUBLIC_STRIPE_PUBLISHABLE_KEY: string;
}

declare module '$env/dynamic/public' {
  export const PUBLIC_SITE_URL: string;
  export const PUBLIC_SENTRY_DSN: string;
  export const PUBLIC_STRIPE_PUBLISHABLE_KEY: string;
}

declare module '$env/dynamic/private' {
  export const DATABASE_URL: string;
  export const BETTER_AUTH_SECRET: string;
  export const BETTER_AUTH_URL: string;
  export const GITHUB_CLIENT_ID: string;
  export const GITHUB_CLIENT_SECRET: string;
  export const GOOGLE_CLIENT_ID: string;
  export const GOOGLE_CLIENT_SECRET: string;
  export const PAYMENT_PROVIDER: string;
  export const POLAR_ACCESS_TOKEN: string;
  export const POLAR_WEBHOOK_SECRET: string;
  export const POLAR_SERVER: string;
  export const STRIPE_SECRET_KEY: string;
  export const STRIPE_WEBHOOK_SECRET: string;
  export const RESEND_API_KEY: string;
}

export {};
