<script lang="ts">
  import '../app.css';
  import { get } from 'svelte/store';
  import { onMount } from 'svelte';
  import type { Snippet } from 'svelte';
  import { browser } from '$app/environment';
  import { beforeNavigate, invalidate } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { ModeWatcher, mode, toggleMode } from 'mode-watcher';
  import LanguagesIcon from '@lucide/svelte/icons/languages';
  import MenuIcon from '@lucide/svelte/icons/menu';
  import MoonIcon from '@lucide/svelte/icons/moon';
  import SunIcon from '@lucide/svelte/icons/sun';
  import XIcon from '@lucide/svelte/icons/x';
  import { clickOutside } from '$lib/actions/clickOutside';
  import { hasMarkdownTwin, markdownTwinPath } from '$lib/aeo';
  import CookieConsent from '$lib/components/CookieConsent.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import JsonLd from '$lib/components/JsonLd.svelte';
  import { Toaster } from '$lib/components/ui/sonner';
  import { locale, setLocale, syncLocale, t } from '$lib/i18n';
  import { LOCALE_LOAD_DEPENDENCY, type SiteLocale } from '$lib/i18n/site-locale';
  import { defaultSeo, mergeSeo, PUBLIC_BASE_URL, seo, type SeoState } from '$lib/seo';
  import { siteConfig } from '$lib/site-config';

  let {
    children,
    data
  }: {
    children: Snippet;
    data: { locale: SiteLocale; year: number };
  } = $props();

  let mobileMenuOpen = $state(false);

  /** Solo en cliente: en SSR `mode.current` es undefined → evita mismatch de hidratación. */
  const isDark = $derived(browser && mode.current === 'dark');

  /**
   * SEO SSR-first: prioriza `page.data.seo` (renderizado en SSR para bots/OG/JSON-LD)
   * y permite overrides reactivos en cliente vía `setSeo(...)`.
   */
  const routeSeo = $derived(mergeSeo((page.data as { seo?: Partial<SeoState> })?.seo));
  const activeSeo = $derived($seo !== defaultSeo ? $seo : routeSeo);

  const canonicalUrl = $derived(`${PUBLIC_BASE_URL}${page.url.pathname}`);

  const markdownAlternateHref = $derived(
    hasMarkdownTwin(page.url.pathname) ? markdownTwinPath(page.url.pathname) : null
  );

  async function handleToggleLocale() {
    const next = get(locale) === 'en' ? 'es' : 'en';
    await setLocale(next, { persist: true });
    await invalidate(LOCALE_LOAD_DEPENDENCY);
  }

  function handleToggleTheme() {
    toggleMode();
  }

  function closeMobileMenu() {
    mobileMenuOpen = false;
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && mobileMenuOpen) {
      mobileMenuOpen = false;
    }
  }

  beforeNavigate(() => {
    seo.set(defaultSeo);
    mobileMenuOpen = false;
  });

  onMount(() => {
    const saved = localStorage.getItem('lang');
    const hasManual = localStorage.getItem('lang_manual') === '1';

    if (hasManual && (saved === 'en' || saved === 'es')) {
      if (saved !== data.locale) {
        void setLocale(saved, { persist: true }).then(() => invalidate(LOCALE_LOAD_DEPENDENCY));
      } else {
        syncLocale(saved);
      }
    } else {
      syncLocale(data.locale);
    }
  });

  function isActivePath(href: string): boolean {
    const path = page.url.pathname;
    return href === '/' ? path === '/' : path === href || path.startsWith(href + '/');
  }

  function navClass(href: string): string {
    if (isActivePath(href)) {
      return 'relative border-b-2 border-primary pb-1 font-bold text-primary transition-colors duration-200 hover:text-primary';
    }
    return 'text-on-surface-variant transition-colors duration-200 hover:text-primary';
  }

  function mobileNavClass(href: string): string {
    if (isActivePath(href)) {
      return 'rounded-xl bg-primary/10 px-4 py-2.5 text-sm font-bold text-primary';
    }
    return 'rounded-xl px-4 py-2.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-muted hover:text-on-surface';
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<svelte:head>
  <title>{activeSeo.title}</title>
  <meta name="description" content={activeSeo.description} />
  {#if activeSeo.keywords.length > 0}
    <meta name="keywords" content={activeSeo.keywords.join(', ')} />
  {/if}
  {#if activeSeo.author}
    <meta name="author" content={activeSeo.author} />
  {/if}
  <link rel="canonical" href={canonicalUrl} />

  <!-- Open Graph -->
  <meta property="og:type" content={activeSeo.ogType} />
  <meta property="og:site_name" content={siteConfig.name} />
  <meta property="og:title" content={activeSeo.ogTitle} />
  <meta property="og:description" content={activeSeo.ogDescription} />
  <meta property="og:url" content={canonicalUrl} />
  <meta property="og:image" content={activeSeo.ogImage} />
  <meta property="og:locale" content={activeSeo.locale === 'en' ? 'en_US' : 'es_ES'} />
  <meta property="og:locale:alternate" content={activeSeo.locale === 'en' ? 'es_ES' : 'en_US'} />

  <!-- Twitter -->
  <meta name="twitter:card" content={activeSeo.twitterCard} />
  <meta name="twitter:title" content={activeSeo.ogTitle} />
  <meta name="twitter:description" content={activeSeo.ogDescription} />
  <meta name="twitter:image" content={activeSeo.ogImage} />
  {#if activeSeo.twitterCreator}
    <meta name="twitter:creator" content={activeSeo.twitterCreator} />
  {/if}

  <!-- GEO: índice para LLMs y twin Markdown AEO -->
  <link rel="alternate" type="text/plain" title="llms.txt" href="/llms.txt" />
  {#if markdownAlternateHref}
    <link rel="alternate" type="text/markdown" href={markdownAlternateHref} />
  {/if}
</svelte:head>

<ModeWatcher defaultMode="system" />

<a href="#main-content" class="skip-link">{$t('layout.skipLink')}</a>

<div class="flex min-h-0 w-full flex-1 flex-col">
  <header class="fixed left-3 right-3 top-0 z-50 mx-auto mt-4 max-w-5xl sm:left-4 sm:right-4">
    <div use:clickOutside={closeMobileMenu}>
      <nav
        aria-label={$t('layout.aria.mainNav')}
        class="flex items-center justify-between gap-3 rounded-full border border-outline-variant bg-surface/85 px-4 py-3 shadow-md backdrop-blur-md sm:px-6"
      >
        <a
          href={resolve('/')}
          class="min-w-0 flex-1 text-balance text-lg leading-tight font-black tracking-tight text-on-surface transition-all duration-200 hover:scale-[1.02] md:flex-none"
        >
          My <span
            class="bg-gradient-to-r from-[#3525cd] to-[#4f46e5] bg-clip-text text-transparent dark:from-[#818cf8] dark:to-[#c7d2fe]"
            >SvelteKit</span
          > Starter
        </a>

        <div class="hidden items-center gap-6 md:flex">
          <a
            class={navClass('/')}
            href={resolve('/')}
            aria-current={isActivePath('/') ? 'page' : undefined}>{$t('layout.nav.home')}</a
          >
          <a
            class={navClass('/components')}
            href={resolve('/components')}
            aria-current={isActivePath('/components') ? 'page' : undefined}
            >{$t('layout.nav.components')}</a
          >
          <a
            class={navClass('/dashboard')}
            href={resolve('/dashboard')}
            aria-current={isActivePath('/dashboard') ? 'page' : undefined}
            >{$t('layout.nav.dashboard')}</a
          >
        </div>

        <div class="flex shrink-0 items-center gap-1 sm:gap-3">
          <div class="flex items-center gap-0.5 sm:gap-1.5">
            <button
              type="button"
              class="inline-flex size-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-muted hover:text-primary"
              onclick={handleToggleTheme}
              aria-label={$t('layout.aria.theme')}
            >
              {#if isDark}
                <SunIcon class="size-5" aria-hidden="true" />
              {:else}
                <MoonIcon class="size-5" aria-hidden="true" />
              {/if}
            </button>
            <button
              type="button"
              class="inline-flex size-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-muted hover:text-primary"
              onclick={handleToggleLocale}
              aria-label={$t('layout.aria.language')}
            >
              <LanguagesIcon class="size-5" aria-hidden="true" />
            </button>
            <a
              href={siteConfig.social.github}
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex size-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-muted hover:text-primary"
              aria-label="GitHub Repository"
            >
              <svg
                class="size-5 fill-current"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
                />
              </svg>
            </a>
            <button
              type="button"
              class="inline-flex size-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-muted hover:text-primary md:hidden"
              onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
              aria-label={$t('layout.aria.toggleMenu')}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
            >
              {#if mobileMenuOpen}
                <XIcon class="size-5" aria-hidden="true" />
              {:else}
                <MenuIcon class="size-5" aria-hidden="true" />
              {/if}
            </button>
          </div>
          <a
            href={`${siteConfig.social.github}/generate`}
            target="_blank"
            rel="noopener noreferrer"
            class="hidden rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-foreground transition-transform hover:brightness-110 active:scale-95 sm:inline-flex"
          >
            {$t('layout.nav.getStarted')}
          </a>
        </div>
      </nav>

      {#if mobileMenuOpen}
        <nav
          id="mobile-nav-menu"
          aria-label={$t('layout.aria.mobileNav')}
          class="mt-2 flex flex-col gap-1 rounded-2xl border border-outline-variant bg-surface/95 p-3 shadow-lg backdrop-blur-md md:hidden"
        >
          <a
            class={mobileNavClass('/')}
            href={resolve('/')}
            aria-current={isActivePath('/') ? 'page' : undefined}
            onclick={closeMobileMenu}>{$t('layout.nav.home')}</a
          >
          <a
            class={mobileNavClass('/components')}
            href={resolve('/components')}
            aria-current={isActivePath('/components') ? 'page' : undefined}
            onclick={closeMobileMenu}>{$t('layout.nav.components')}</a
          >
          <a
            class={mobileNavClass('/dashboard')}
            href={resolve('/dashboard')}
            aria-current={isActivePath('/dashboard') ? 'page' : undefined}
            onclick={closeMobileMenu}>{$t('layout.nav.dashboard')}</a
          >
          <a
            href={`${siteConfig.social.github}/generate`}
            target="_blank"
            rel="noopener noreferrer"
            class="mt-1 inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 sm:hidden"
            onclick={closeMobileMenu}
          >
            {$t('layout.nav.getStarted')}
          </a>
        </nav>
      {/if}
    </div>
  </header>

  <main id="main-content" class="w-full flex-1 pt-28 sm:pt-32">
    <div class="block min-h-0 w-full">
      {@render children()}
    </div>
  </main>

  <Footer />
</div>

<Toaster />
<CookieConsent />
<JsonLd
  type={activeSeo.schemaType}
  headline={activeSeo.headline}
  datePublished={activeSeo.datePublished}
  dateModified={activeSeo.dateModified}
  description={activeSeo.description}
  author={activeSeo.author}
  image={activeSeo.ogImage}
  locale={activeSeo.locale}
  faq={activeSeo.faq}
  howto={activeSeo.howto}
  softwareName={activeSeo.softwareName}
  softwareCategory={activeSeo.softwareCategory}
/>
