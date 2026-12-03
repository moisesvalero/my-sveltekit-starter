import { LOCALE_LOAD_DEPENDENCY, type SiteLocale } from '$lib/i18n/site-locale';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals, depends }) => {
  depends(LOCALE_LOAD_DEPENDENCY);
  const locale: SiteLocale = locals.locale === 'en' ? 'en' : 'es';

  return {
    year: new Date().getFullYear(),
    locale,
    user: locals.user
      ? {
          id: locals.user.id,
          name: locals.user.name,
          email: locals.user.email,
          role: locals.user.role ?? 'user',
          emailVerified: locals.user.emailVerified,
          twoFactorEnabled: locals.user.twoFactorEnabled ?? false
        }
      : null
  };
};
