import { env } from '$env/dynamic/public';
import { normalizeBaseUrl } from '$lib/base-url';

export const GET = () => {
  const baseUrl = normalizeBaseUrl(env.PUBLIC_SITE_URL);

  const body = `# Todos los crawlers
User-agent: *
Allow: /
Disallow: /api/
Allow: /api/og

# ====== AI Crawlers (GEO) ======

# OpenAI - ChatGPT / GPTBot
User-agent: GPTBot
Allow: /
Disallow: /api/
Allow: /api/og

# OpenAI - SearchBot (SearchGPT)
User-agent: OAI-SearchBot
Allow: /
Disallow: /api/
Allow: /api/og

# Anthropic - Claude
User-agent: ClaudeBot
Allow: /
Disallow: /api/
Allow: /api/og

User-agent: Claude-Web
Allow: /
Disallow: /api/
Allow: /api/og

User-agent: anthropic-ai
Allow: /
Disallow: /api/
Allow: /api/og

# Google AI - Gemini
User-agent: Google-Extended
Allow: /
Disallow: /api/
Allow: /api/og

# Apple AI
User-agent: Applebot-Extended
Allow: /
Disallow: /api/
Allow: /api/og

# Perplexity AI
User-agent: PerplexityBot
Allow: /
Disallow: /api/
Allow: /api/og

# Common Crawl (datos de entrenamiento)
User-agent: CCBot
Allow: /
Disallow: /api/
Allow: /api/og

# Meta AI
User-agent: FacebookBot
Allow: /
Disallow: /api/
Allow: /api/og

# Cohere
User-agent: cohere-ai
Allow: /
Disallow: /api/
Allow: /api/og

# ====== Sitemap & GEO ======
Sitemap: ${baseUrl}/sitemap.xml

# Índice GEO para LLMs (llmstxt.org)
# - ${baseUrl}/llms.txt        índice corto en Markdown
# - ${baseUrl}/llms-full.txt   contenido completo del sitio en Markdown`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'max-age=0, s-maxage=3600'
    }
  });
};
