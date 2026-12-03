import { env } from '$env/dynamic/public';
import { writable } from 'svelte/store';
import { normalizeBaseUrl } from '$lib/base-url';
import { siteConfig } from '$lib/site-config';

const baseUrl = normalizeBaseUrl(env.PUBLIC_SITE_URL);

/**
 * Estado SEO/GEO centralizado para toda la app.
 *
 * Para compatibilidad completa en SSR (bots, OpenGraph y JSON-LD), cada ruta debe
 * retornar `seo` desde su `+page.ts` / `+page.server.ts` y `+layout.svelte` lo consume
 * vía `page.data.seo`. `setSeo(...)` queda como override reactivo opcional en cliente.
 */
export interface FaqItem {
  question: string;
  answer: string;
}

export interface HowToStep {
  name: string;
  text: string;
}

export type SchemaType =
  | 'WebSite'
  | 'WebPage'
  | 'Article'
  | 'BlogPosting'
  | 'Product'
  | 'SoftwareApplication'
  | 'FAQPage'
  | 'HowTo'
  | 'CollectionPage'
  | 'AboutPage'
  | 'ContactPage';

export interface SeoState {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogUrl: string;
  ogType: 'website' | 'article' | 'product';
  twitterCard: 'summary' | 'summary_large_image';
  twitterCreator: string;
  canonical: string;
  schemaType: SchemaType;
  headline: string;
  datePublished: string;
  dateModified: string;
  author: string;
  keywords: string[];
  locale: string;
  /** Lista de preguntas/respuestas: si está presente, JsonLd inyecta FAQPage. */
  faq: FaqItem[];
  /** Pasos para JSON-LD HowTo (los 4 steps del home, por ejemplo). */
  howto: HowToStep[];
  /** Nombre del producto/aplicación cuando se quiere SoftwareApplication. */
  softwareName: string;
  /** Categoría de la aplicación (BusinessApplication, DeveloperApplication, etc.). */
  softwareCategory: string;
}

export const defaultSeo: SeoState = {
  title: `${siteConfig.name} | ${siteConfig.tagline}`,
  description: siteConfig.tagline,
  ogTitle: `${siteConfig.name} | ${siteConfig.tagline}`,
  ogDescription: siteConfig.tagline,
  ogImage: `${baseUrl}${siteConfig.ogImage}`,
  ogUrl: baseUrl,
  ogType: 'website',
  twitterCard: 'summary_large_image',
  twitterCreator: '',
  canonical: baseUrl,
  schemaType: 'WebSite',
  headline: '',
  datePublished: '',
  dateModified: '',
  author: siteConfig.author.name,
  keywords: [],
  locale: 'es',
  faq: [],
  howto: [],
  softwareName: '',
  softwareCategory: ''
};

export function mergeSeo(data?: Partial<SeoState> | null): SeoState {
  if (!data) return defaultSeo;
  return {
    ...defaultSeo,
    ...data
  };
}

export const seo = writable<SeoState>(defaultSeo);

/** Mezcla parcial sobre los valores por defecto; pensado para overrides reactivos en cliente. */
export const setSeo = (data: Partial<SeoState> = {}) => {
  seo.set(mergeSeo(data));
};

/** URL absoluta del endpoint OG dinámico (SVG). */
export function generateOgImageUrl(title: string): string {
  const text = encodeURIComponent(title.slice(0, 80));
  return `${baseUrl}/api/og?title=${text}`;
}

/** Base URL pública sin slash final, expuesta para que sitemap/llms.txt/JsonLd no la recalculen. */
export const PUBLIC_BASE_URL = baseUrl;
