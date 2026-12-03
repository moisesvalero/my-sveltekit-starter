import { building, dev } from '$app/environment';
import { getRequestEvent } from '$app/server';
import { env } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { admin, organization, twoFactor } from 'better-auth/plugins';
import { sveltekitCookies } from 'better-auth/svelte-kit';

import { db } from '$lib/server/db/client';

const DEV_ONLY_SECRET = 'dev-only-better-auth-secret-do-not-use-in-production-32';

function resolveAuthSecret(): string {
  const secret = env.BETTER_AUTH_SECRET?.trim();
  if (secret && secret.length >= 32) {
    return secret;
  }
  if (building || dev) {
    return DEV_ONLY_SECRET;
  }
  throw new Error(
    'BETTER_AUTH_SECRET must be configured with at least 32 characters in production'
  );
}

export function isAuthConfigured(): boolean {
  if (building) return false;
  if (dev) return Boolean(env.DATABASE_URL);
  const secret = env.BETTER_AUTH_SECRET?.trim();
  return Boolean(env.DATABASE_URL && secret && secret.length >= 32);
}

function createAuthInstance() {
  const socialProviders: NonNullable<Parameters<typeof betterAuth>[0]['socialProviders']> = {};

  if (env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET) {
    socialProviders.github = {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET
    };
  }

  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
    socialProviders.google = {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET
    };
  }

  return betterAuth({
    database: prismaAdapter(db, {
      provider: 'postgresql'
    }),
    secret: resolveAuthSecret(),
    baseURL: env.BETTER_AUTH_URL || publicEnv.PUBLIC_SITE_URL || 'http://localhost:5173',
    emailAndPassword: {
      enabled: true
    },
    socialProviders,
    plugins: [
      admin({
        defaultRole: 'user'
      }),
      organization({
        allowUserToCreateOrganization: true
      }),
      twoFactor({
        issuer: 'MySvelteKitStarter'
      }),
      sveltekitCookies(getRequestEvent)
    ]
  });
}

type AuthInstance = ReturnType<typeof createAuthInstance>;

let authInstance: AuthInstance | undefined;

export function getAuth(): AuthInstance {
  if (!authInstance) {
    authInstance = createAuthInstance();
  }
  return authInstance;
}

export type Session = AuthInstance['$Infer']['Session']['session'];
export type User = AuthInstance['$Infer']['Session']['user'];
