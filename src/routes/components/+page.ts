import type { PageLoad } from './$types';
import type { SeoState } from '$lib/seo';
import { defaultLocale, tFor, type SupportedLocale } from '$lib/site-pages';

export const load: PageLoad = async ({ parent, data }) => {
  const parentData = await parent();
  const locale = (parentData?.locale ?? defaultLocale) as SupportedLocale;

  const title = tFor(locale, 'componentsPage.seo.title', 'Componentes UI');
  const description = tFor(locale, 'componentsPage.seo.description', 'Catálogo de componentes UI');

  const seo: Partial<SeoState> = {
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    schemaType: 'CollectionPage',
    headline: tFor(locale, 'componentsPage.title', 'Componentes'),
    locale,
    keywords: [
      'Svelte 5',
      'shadcn-svelte',
      'UI kit',
      'Tailwind CSS',
      'SvelteKit',
      'FAQ',
      'pricing',
      'blog mdsvex'
    ]
  };

  return {
    ...data,
    seo
  };
};
