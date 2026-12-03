import type { PageLoad } from './$types';
import type { SeoState } from '$lib/seo';
import { defaultLocale, tFor, type SupportedLocale } from '$lib/site-pages';

export const load: PageLoad = async ({ parent }) => {
  const parentData = await parent();
  const locale = (parentData?.locale ?? defaultLocale) as SupportedLocale;

  const title = tFor(locale, 'cookiePolicy.seo.title', 'Política de cookies');
  const description = tFor(locale, 'cookiePolicy.seo.description', '');

  const seo: Partial<SeoState> = {
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    schemaType: 'WebPage',
    headline: tFor(locale, 'cookiePolicy.title', 'Política de cookies'),
    locale
  };

  return { seo };
};
