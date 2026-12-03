import en from './i18n/en.json';
import es from './i18n/es.json';

export type SitePageGroup = 'primary' | 'demo' | 'docs';

export interface SitePage {
  /** Path absoluto sin trailing slash (excepto la home, que es '/'). */
  path: string;
  /** Clave i18n del título (`home.seo.title`, etc.). */
  titleKey: string;
  /** Clave i18n de la descripción. */
  descKey: string;
  /** Frecuencia de cambio para sitemap. */
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  /** Prioridad para sitemap (0.0 – 1.0). */
  priority: number;
  /** Agrupación lógica en llms.txt. */
  group: SitePageGroup;
  /** Si es `false`, queda fuera de sitemap/llms (útil para rutas privadas o redirects). */
  index?: boolean;
  /** Si es `false`, no se genera twin Markdown AEO. Default: true en `publicPages()`. */
  aeoTwin?: boolean;
}

export const sitePages: SitePage[] = [
  {
    path: '/',
    titleKey: 'home.seo.title',
    descKey: 'home.seo.description',
    changefreq: 'weekly',
    priority: 1.0,
    group: 'primary'
  },
  {
    path: '/components',
    titleKey: 'componentsPage.seo.title',
    descKey: 'componentsPage.seo.description',
    changefreq: 'monthly',
    priority: 0.9,
    group: 'primary'
  },
  {
    path: '/politica-cookies',
    titleKey: 'cookiePolicy.seo.title',
    descKey: 'cookiePolicy.seo.description',
    changefreq: 'yearly',
    priority: 0.3,
    group: 'docs',
    aeoTwin: false
  },
  {
    path: '/dashboard',
    titleKey: 'dashboard.seo.title',
    descKey: 'dashboard.seo.description',
    changefreq: 'monthly',
    priority: 0.4,
    group: 'demo',
    index: false,
    aeoTwin: false
  }
];

/** Locales soportados por el sitio (alineado con `src/lib/i18n`). */
export const supportedLocales = ['es', 'en'] as const;
export type SupportedLocale = (typeof supportedLocales)[number];
export const defaultLocale: SupportedLocale = 'es';

const dictionaries: Record<SupportedLocale, typeof en> = { es, en };

/** Resuelve una clave dotted en un JSON sin lanzar; devuelve `fallback` si no existe. */
export function tFor(locale: SupportedLocale, key: string, fallback = ''): string {
  const parts = key.split('.');
  let value: unknown = dictionaries[locale];
  for (const part of parts) {
    if (value && typeof value === 'object' && part in (value as Record<string, unknown>)) {
      value = (value as Record<string, unknown>)[part];
    } else {
      return fallback;
    }
  }
  return typeof value === 'string' ? value : fallback;
}

/** Páginas publicables (sitemap + llms.txt). */
export function publicPages(): SitePage[] {
  return sitePages.filter((p) => p.index !== false);
}

/** Páginas con twin Markdown AEO (content negotiation + `.md` URL). */
export function pagesWithTwins(): SitePage[] {
  return publicPages().filter((p) => p.aeoTwin !== false);
}

export { markdownTwinPath } from './aeo/paths';
