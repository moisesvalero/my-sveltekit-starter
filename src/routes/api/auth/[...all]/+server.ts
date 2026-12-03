import { json } from '@sveltejs/kit';
import { toSvelteKitHandler } from 'better-auth/svelte-kit';
import type { RequestEvent, RequestHandler } from './$types';

import { getAuth, isAuthConfigured } from '$lib/server/auth';
import { checkRateLimit, getClientIp } from '$lib/server/security/rate-limit';

async function handleAuth(event: RequestEvent, enforceRateLimit: boolean): Promise<Response> {
  if (!isAuthConfigured()) {
    return json({ error: 'Authentication service is not configured' }, { status: 503 });
  }

  if (enforceRateLimit) {
    const ip = getClientIp(event.request);
    const limit = checkRateLimit(`auth:${ip}`, { limit: 20, windowMs: 15 * 60 * 1000 });
    if (!limit.allowed) {
      return json(
        { error: 'Too many authentication attempts. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(Math.ceil((limit.resetAt - Date.now()) / 1000)) }
        }
      );
    }
  }

  const handler = toSvelteKitHandler(getAuth());
  return handler(event);
}

export const GET: RequestHandler = (event) => handleAuth(event, false);
export const POST: RequestHandler = (event) => handleAuth(event, true);
export const PUT: RequestHandler = (event) => handleAuth(event, true);
export const PATCH: RequestHandler = (event) => handleAuth(event, true);
export const DELETE: RequestHandler = (event) => handleAuth(event, true);
