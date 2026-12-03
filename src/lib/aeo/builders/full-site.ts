import { env } from '$env/dynamic/public';
import { normalizeBaseUrl } from '$lib/base-url';
import { siteConfig } from '$lib/site-config';
import { markdownTwinPath, publicPages, type SupportedLocale } from '$lib/site-pages';
import { buildFaqMarkdown, buildHomeSections, createTranslator } from '../shared';

export function getPublicBaseUrl(): string {
  return normalizeBaseUrl(env.PUBLIC_SITE_URL);
}

/** Full-site Markdown for `/llms-full.txt`. */
export function buildFullSiteMarkdown(locale: SupportedLocale): string {
  const baseUrl = getPublicBaseUrl();
  const t = createTranslator(locale);
  const home = buildHomeSections(t);
  const faq = buildFaqMarkdown(t);
  const pages = publicPages();

  return `# ${siteConfig.name}

> ${siteConfig.tagline}

URL canónica: ${baseUrl}
Idiomas: ES, EN
Licencia: MIT
Repositorio: ${siteConfig.social.github}

---

## Resumen del proyecto

${home.description}

**Stack técnico**

- Svelte 5 (runes: \`$state\`, \`$props\`, \`$derived\`, \`$effect\`)
- SvelteKit 2 (filesystem routing, load(), form actions)
- TypeScript 5
- Tailwind CSS v4
- UI tipo shadcn-svelte (código en el repo, no en un paquete opaco)
- mode-watcher (dark mode)
- mdsvex (blog en Markdown)
- Better Auth + Prisma 7 + PostgreSQL (auth, organizaciones B2B y ledger de créditos)
- Polar.sh y Stripe (webhooks firmados e idempotentes)

---

## Home — ${home.heroTitle}

${home.heroSubtitle}

### ${home.featuresTitle}

${home.features.map((f) => `- **${f.title}** — ${f.desc}`).join('\n')}

### ${home.stepsTitle}

${home.steps.map((s, i) => `${i + 1}. **${s.title}** — ${s.desc}`).join('\n')}

---

## Preguntas frecuentes

${faq}

---

## Páginas indexables

${pages
  .map((p) => {
    const mdSuffix =
      p.aeoTwin !== false ? ` · [Markdown](${baseUrl}${markdownTwinPath(p.path)})` : '';
    return `- [${t(p.titleKey, p.path)}](${baseUrl}${p.path}) — ${t(p.descKey, '')}${mdSuffix}`;
  })
  .join('\n')}

---

## Recursos para IAs

- Índice corto (llms.txt): ${baseUrl}/llms.txt
- Sitemap XML: ${baseUrl}/sitemap.xml
- Robots: ${baseUrl}/robots.txt
- OG dinámico: ${baseUrl}/api/og?title=Texto
`;
}
