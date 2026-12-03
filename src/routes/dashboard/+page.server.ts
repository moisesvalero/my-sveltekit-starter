import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { LOCALE_LOAD_DEPENDENCY } from '$lib/i18n/site-locale';
import type { SeoState } from '$lib/seo';
import { isAuthConfigured } from '$lib/server/auth';
import { getCreditBalance } from '$lib/server/payments/credits';
import { defaultLocale, tFor, type SupportedLocale } from '$lib/site-pages';

export const load: PageServerLoad = async ({ locals, depends }) => {
  depends(LOCALE_LOAD_DEPENDENCY);
  const authConfigured = isAuthConfigured();

  if (authConfigured && !locals.user) {
    redirect(303, '/');
  }

  const locale = (locals.locale ?? defaultLocale) as SupportedLocale;
  const title = tFor(locale, 'dashboard.seo.title', 'Dashboard SaaS | My SvelteKit Starter');
  const description = tFor(locale, 'dashboard.seo.description', '');

  let balance = 500;
  if (authConfigured && locals.user) {
    try {
      balance = await getCreditBalance(locals.user.id);
    } catch {
      balance = 0;
    }
  }

  const seo: Partial<SeoState> = {
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    schemaType: 'WebPage',
    headline: tFor(locale, 'dashboard.title', 'Dashboard SaaS'),
    locale
  };

  return {
    isDemoMode: !authConfigured,
    balance,
    account: locals.user
      ? {
          role: locals.user.role ?? 'user',
          emailVerified: locals.user.emailVerified,
          twoFactorEnabled: locals.user.twoFactorEnabled ?? false,
          organizationName: locals.user.name || locals.user.email
        }
      : {
          role: 'Administrator (Demo)',
          emailVerified: true,
          twoFactorEnabled: true,
          organizationName: 'Nova Labs Corp (Owner)'
        },
    seo
  };
};
