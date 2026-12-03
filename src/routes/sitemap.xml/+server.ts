import { env } from '$env/dynamic/public';
import { normalizeBaseUrl } from '$lib/base-url';
import { publicPages } from '$lib/site-pages';

/**
 * /sitemap.xml — generado desde el registro `publicPages()`.
 * Solo incluye URLs HTML indexables (los twins `.md` llevan `X-Robots-Tag: noindex`
 * y se descubren vía cabecera HTTP `Link`, `<link rel="alternate">` y `/llms.txt`).
 */
export const GET = () => {
  const baseUrl = normalizeBaseUrl(env.PUBLIC_SITE_URL);
  const pages = publicPages();

  const renderUrl = (path: string, priority: number, changefreq: string) => `  <url>
    <loc>${baseUrl}${path}</loc>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority.toFixed(1)}</priority>
  </url>`;

  const htmlUrls = pages.map((p) => renderUrl(p.path, p.priority, p.changefreq)).join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${htmlUrls}
</urlset>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'max-age=0, s-maxage=3600'
    }
  });
};
