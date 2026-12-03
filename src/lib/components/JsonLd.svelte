<script lang="ts">
  /**
   * JSON-LD universal para SEO + GEO.
   *
   * Inyecta automáticamente:
   *  - Organization (con logo PNG válido para Google Rich Results)
   *  - WebSite
   *  - El schema de la página (`type` prop: WebPage | Article | FAQPage…)
   *  - BreadcrumbList (auto desde la URL)
   *  - FAQPage si se pasa `faq`
   *  - HowTo si se pasa `howto`
   *  - SoftwareApplication si se pasa `softwareName`
   */
  import { page } from '$app/state';
  import { PUBLIC_BASE_URL, type FaqItem, type HowToStep, type SchemaType } from '$lib/seo';
  import { siteConfig } from '$lib/site-config';

  let {
    type = 'WebSite',
    headline = '',
    datePublished = '',
    dateModified = '',
    image = '',
    author = siteConfig.author.name,
    description = siteConfig.tagline,
    locale = 'es',
    faq = [],
    howto = [],
    softwareName = '',
    softwareCategory = ''
  }: {
    type?: SchemaType;
    headline?: string;
    datePublished?: string;
    dateModified?: string;
    image?: string;
    author?: string;
    description?: string;
    locale?: string;
    faq?: FaqItem[];
    howto?: HowToStep[];
    softwareName?: string;
    softwareCategory?: string;
  } = $props();

  const base = PUBLIC_BASE_URL;
  const logoPngUrl = `${base}/favicon.png`;
  const path = $derived(page ? page.url.pathname : '/');
  const fullUrl = $derived(`${base}${path}`);
  const normalizedLocale = $derived(locale === 'en' ? 'en' : 'es');

  /** Escapa caracteres peligrosos para evitar romper `<script>` en `{@html}` (XSS). */
  function serializeJsonLd(data: unknown): string {
    return JSON.stringify(data)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  function renderLdScript(data: unknown): string {
    return `<script type="application/ld+json">${serializeJsonLd(data)}</` + `script>`;
  }

  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: base,
    logo: logoPngUrl,
    sameAs: [siteConfig.social.github, siteConfig.social.linkedin].filter(Boolean)
  };

  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: base,
    inLanguage: ['es', 'en']
  };

  const pageSchema = $derived({
    '@context': 'https://schema.org',
    '@type': type,
    name: headline || siteConfig.name,
    description,
    url: fullUrl,
    inLanguage: normalizedLocale,
    ...(headline && { headline }),
    ...(datePublished && { datePublished }),
    ...(dateModified && { dateModified }),
    ...(image && { image: image.startsWith('http') ? image : `${base}${image}` }),
    ...((type === 'Article' || type === 'BlogPosting') && {
      author: { '@type': 'Person', name: author },
      publisher: {
        '@type': 'Organization',
        name: siteConfig.name,
        url: base,
        logo: { '@type': 'ImageObject', url: logoPngUrl }
      },
      mainEntityOfPage: { '@type': 'WebPage', '@id': fullUrl }
    })
  });

  function safeDecodeSegment(seg: string): string {
    try {
      return decodeURIComponent(seg);
    } catch {
      return seg;
    }
  }

  const breadcrumb = $derived({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: normalizedLocale === 'en' ? 'Home' : 'Inicio',
        item: base
      },
      ...path
        .split('/')
        .filter(Boolean)
        .map((seg, i, arr) => ({
          '@type': 'ListItem',
          position: i + 2,
          name: safeDecodeSegment(seg)
            .replace(/-/g, ' ')
            .replace(/^\w/, (c) => c.toUpperCase()),
          item: `${base}/${arr.slice(0, i + 1).join('/')}`
        }))
    ]
  });

  const faqSchema = $derived(
    faq.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faq.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer }
          }))
        }
      : null
  );

  const howtoSchema = $derived(
    howto.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: headline || siteConfig.name,
          step: howto.map((s, i) => ({
            '@type': 'HowToStep',
            position: i + 1,
            name: s.name,
            text: s.text
          }))
        }
      : null
  );

  const softwareSchema = $derived(
    softwareName
      ? {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: softwareName,
          url: base,
          applicationCategory: softwareCategory || 'DeveloperApplication',
          operatingSystem: 'Web',
          description,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          author: { '@type': 'Person', name: author }
        }
      : null
  );
</script>

<svelte:head>
  {@html renderLdScript(organization)}
  {@html renderLdScript(website)}
  {@html renderLdScript(pageSchema)}
  {#if path !== '/'}
    {@html renderLdScript(breadcrumb)}
  {/if}
  {#if faqSchema}
    {@html renderLdScript(faqSchema)}
  {/if}
  {#if howtoSchema}
    {@html renderLdScript(howtoSchema)}
  {/if}
  {#if softwareSchema}
    {@html renderLdScript(softwareSchema)}
  {/if}
</svelte:head>
