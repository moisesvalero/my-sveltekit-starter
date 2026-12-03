import type { PageLoad } from './$types';
import { FAQ_KEYS } from '$lib/aeo/shared';
import type { SeoState } from '$lib/seo';
import { siteConfig } from '$lib/site-config';
import { defaultLocale, tFor, type SupportedLocale } from '$lib/site-pages';

const PUBLISHED_DATE = '2026-05-01T00:00:00.000Z';

export const load: PageLoad = async ({ parent }) => {
  const parentData = await parent();
  const locale = (parentData?.locale ?? defaultLocale) as SupportedLocale;

  const title = tFor(locale, 'home.seo.title', `${siteConfig.name} | ${siteConfig.tagline}`);
  const description = tFor(locale, 'home.seo.description', siteConfig.tagline);
  const headline = tFor(locale, 'home.hero.title', siteConfig.name);

  const seo: Partial<SeoState> = {
    title,
    description,
    ogTitle: siteConfig.name,
    ogDescription: description,
    twitterCard: 'summary_large_image',
    schemaType: 'WebPage',
    headline,
    author: siteConfig.author.name,
    locale,
    datePublished: PUBLISHED_DATE,
    keywords: [
      'SvelteKit',
      'Svelte 5',
      'TypeScript',
      'Tailwind CSS',
      'shadcn-svelte',
      'starter template'
    ],
    softwareName: siteConfig.name,
    softwareCategory: 'DeveloperApplication',
    howto: [1, 2, 3, 4].map((n) => ({
      name: tFor(locale, `home.steps.step${n}.title`),
      text: tFor(locale, `home.steps.step${n}.desc`)
    })),
    faq: FAQ_KEYS.map((key) => ({
      question: tFor(locale, `componentsPage.demos.faq.items.${key}.q`),
      answer: tFor(locale, `componentsPage.demos.faq.items.${key}.a`)
    }))
  };

  return { seo };
};
