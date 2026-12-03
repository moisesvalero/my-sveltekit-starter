import type { Handle } from '@sveltejs/kit';
import { building, dev } from '$app/environment';
import {
  appendHtmlAeoHeaders,
  getPageMarkdown,
  hasMarkdownTwin,
  htmlPathFromMdUrl,
  isAiBot,
  isNotAcceptable,
  markdownTwinHeaders,
  markdownTwinPath,
  normalizePathname,
  prefersMarkdown
} from '$lib/aeo';
import { resolveRequestLocale } from '$lib/i18n/site-locale';
import { getAuth, isAuthConfigured } from '$lib/server/auth';
import { applySecurityHeaders } from '$lib/server/security-headers';

function hasAuthCookie(request: Request): boolean {
  const cookieHeader = request.headers.get('cookie');
  return Boolean(cookieHeader && cookieHeader.includes('better-auth'));
}

export const handle: Handle = async ({ event, resolve }) => {
  event.locals.user = null;
  event.locals.session = null;

  if (isAuthConfigured() && hasAuthCookie(event.request)) {
    try {
      const session = await getAuth().api.getSession({
        headers: event.request.headers
      });
      event.locals.user = session?.user ?? null;
      event.locals.session = session?.session ?? null;
    } catch {
      event.locals.user = null;
      event.locals.session = null;
    }
  }

  const lang = resolveRequestLocale(event);
  event.locals.locale = lang;

  const accept = event.request.headers.get('accept');
  const pathname = normalizePathname(event.url.pathname);
  const mdHtmlPath = htmlPathFromMdUrl(pathname);
  const htmlPath = mdHtmlPath ?? pathname;
  const userAgent = event.request.headers.get('user-agent');
  const negotiatedMarkdown = !mdHtmlPath && (prefersMarkdown(accept) || isAiBot(userAgent));

  let response: Response;

  if (hasMarkdownTwin(htmlPath) && (mdHtmlPath || negotiatedMarkdown)) {
    const body = getPageMarkdown(htmlPath, lang);
    if (body) {
      response = new Response(body, {
        headers: markdownTwinHeaders(body, {
          cacheControl: negotiatedMarkdown
            ? 'private, no-store'
            : 'private, max-age=0, must-revalidate',
          vary: negotiatedMarkdown
            ? 'Accept, User-Agent, Accept-Language, Cookie'
            : 'Accept, Accept-Language, Cookie'
        })
      });
    } else {
      response = await resolve(event, {
        transformPageChunk: ({ html }) => html.replace('%lang%', lang)
      });
    }
  } else if (hasMarkdownTwin(htmlPath) && isNotAcceptable(accept)) {
    response = new Response('Not Acceptable', {
      status: 406,
      headers: { 'Content-Type': 'text/plain', Vary: 'Accept' }
    });
  } else {
    response = await resolve(event, {
      transformPageChunk: ({ html }) => html.replace('%lang%', lang)
    });

    if (hasMarkdownTwin(htmlPath) && response.headers.get('content-type')?.includes('text/html')) {
      appendHtmlAeoHeaders(response.headers, markdownTwinPath(htmlPath));
    }
  }

  applySecurityHeaders(response.headers, {
    building,
    dev,
    pathname: event.url.pathname
  });

  return response;
};
