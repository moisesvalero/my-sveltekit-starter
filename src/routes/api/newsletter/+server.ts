import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { checkRateLimit, getClientIp } from '$lib/server/security/rate-limit';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const POST: RequestHandler = async ({ request }) => {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`newsletter:${ip}`, { limit: 10, windowMs: 15 * 60 * 1000 });
  if (!limit.allowed) {
    throw error(429, 'Too many requests');
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw error(400, 'Invalid JSON');
  }

  const email =
    typeof (body as { email?: unknown })?.email === 'string'
      ? (body as { email: string }).email.trim()
      : '';

  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    return json({ ok: false, error: 'Invalid email address' }, { status: 400 });
  }

  // Demo endpoint: en producción conectar aquí Resend, Loops, Brevo o base de datos.
  return json({ ok: true });
};
