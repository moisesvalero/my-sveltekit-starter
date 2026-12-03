<script lang="ts">
  import { resolve } from '$app/paths';
  import { t } from '$lib/i18n';
  import { siteConfig } from '$lib/site-config';
</script>

<footer
  class="relative z-10 mt-auto flex w-full shrink-0 flex-col items-center justify-between gap-8 border-t border-outline-variant bg-inverse-surface px-8 py-12 md:flex-row dark:bg-surface-container-lowest"
>
  <div class="flex flex-col gap-2 text-center md:text-left">
    <div class="font-h3 text-h3 font-bold text-surface dark:text-on-surface">{siteConfig.name}</div>
    <p class="font-body-sm text-body-sm text-outline-variant dark:text-on-surface-variant">
      © {new Date().getFullYear()}
      {siteConfig.name}.
      {$t('layout.footer.builtBy')}
      <a
        href={siteConfig.author.url}
        target="_blank"
        rel="noopener noreferrer"
        class="font-bold underline transition-colors duration-200 hover:text-primary"
      >
        {siteConfig.author.name}
      </a>
    </p>
  </div>
  <div class="flex flex-wrap justify-center gap-6 sm:gap-8">
    <a
      class="font-body-sm text-body-sm text-outline-variant opacity-85 transition-colors hover:text-surface hover:opacity-100 dark:text-on-surface-variant dark:hover:text-primary"
      href={resolve('/dashboard')}>{$t('layout.nav.dashboard')}</a
    >
    <a
      class="font-body-sm text-body-sm text-outline-variant opacity-85 transition-colors hover:text-surface hover:opacity-100 dark:text-on-surface-variant dark:hover:text-primary"
      href={resolve('/components')}>{$t('layout.footer.documentation')}</a
    >
    <a
      class="font-body-sm text-body-sm text-outline-variant opacity-85 transition-colors hover:text-surface hover:opacity-100 dark:text-on-surface-variant dark:hover:text-primary"
      href={resolve('/politica-cookies')}>{$t('layout.footer.cookies')}</a
    >
    <a
      class="font-body-sm text-body-sm text-outline-variant opacity-85 transition-colors hover:text-surface hover:opacity-100 dark:text-on-surface-variant dark:hover:text-primary"
      href={siteConfig.social.github}
      target="_blank"
      rel="noopener noreferrer">GitHub</a
    >
  </div>
</footer>
