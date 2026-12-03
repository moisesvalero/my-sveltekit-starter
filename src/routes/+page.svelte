<script lang="ts">
  import { resolve } from '$app/paths';
  import BotIcon from '@lucide/svelte/icons/bot';
  import CloudUploadIcon from '@lucide/svelte/icons/cloud-upload';
  import GlobeIcon from '@lucide/svelte/icons/globe';
  import LayoutDashboardIcon from '@lucide/svelte/icons/layout-dashboard';
  import RocketIcon from '@lucide/svelte/icons/rocket';
  import ShieldIcon from '@lucide/svelte/icons/shield';
  import ZapIcon from '@lucide/svelte/icons/zap';
  import { t } from '$lib/i18n';
  import { siteConfig } from '$lib/site-config';
</script>

<!-- Home — textos desde i18n (ES/EN); SEO servido desde +page.ts (SSR) -->
<div>
  <!-- Hero Section -->
  <section class="mx-auto mb-20 max-w-5xl px-5 text-center sm:px-6 md:mb-24">
    <h1
      class="mx-auto mb-6 max-w-3xl text-balance font-h1 text-3xl leading-tight text-on-surface sm:text-5xl md:text-h1"
    >
      {$t('home.hero.title')}
    </h1>
    <p
      class="mx-auto mb-8 max-w-2xl font-subtitle text-base text-on-surface-variant sm:text-subtitle"
    >
      {$t('home.hero.subtitle')}
    </p>
    <div
      class="mx-auto flex w-full max-w-[22rem] flex-col justify-center gap-4 sm:max-w-none sm:flex-row sm:flex-wrap"
    >
      <a
        href={`${siteConfig.social.github}/generate`}
        target="_blank"
        rel="noopener noreferrer"
        class="accent-glow w-full rounded-xl bg-primary px-8 py-3 text-center font-bold text-primary-foreground shadow-lg transition-all hover:brightness-110 sm:w-auto"
      >
        {$t('home.hero.ctaPrimary')}
      </a>
      <a
        href={resolve('/components')}
        class="w-full rounded-xl border border-outline-variant bg-surface-container-high px-8 py-3 text-center font-bold text-on-surface transition-colors hover:bg-surface-variant sm:w-auto"
      >
        {$t('home.hero.ctaSecondary')}
      </a>
      <a
        href={resolve('/dashboard')}
        class="w-full rounded-xl border border-primary/40 bg-primary/10 px-8 py-3 text-center font-bold text-primary transition-all hover:bg-primary/20 sm:w-auto"
      >
        {$t('home.hero.ctaDashboard')}
      </a>
    </div>
  </section>

  <!-- Code Snippet Section -->
  <section class="mx-auto mb-28 max-w-4xl px-5 sm:px-6 md:mb-32">
    <div class="code-window min-w-0 overflow-hidden rounded-xl">
      <div
        class="flex items-center justify-between border-b border-outline-variant bg-surface-container px-4 py-2"
      >
        <div class="flex gap-1.5" aria-hidden="true">
          <div class="size-3 rounded-full bg-red-500/50"></div>
          <div class="size-3 rounded-full bg-yellow-500/50"></div>
          <div class="size-3 rounded-full bg-green-500/50"></div>
        </div>
        <div
          class="min-w-0 truncate px-3 text-center font-code text-xs text-on-surface-variant sm:text-body-sm"
        >
          src/lib/components/Counter.svelte
        </div>
        <div class="hidden w-12 shrink-0 sm:block"></div>
      </div>
      <div
        class="overflow-x-auto bg-surface-container-lowest p-4 font-code text-sm sm:p-6 sm:text-body"
      >
        <pre class="min-w-max leading-relaxed text-on-surface-variant"><code
            >&lt;<span class="text-primary-container">script</span> <span class="text-secondary"
              >lang="ts"</span
            >&gt;
  <span class="text-secondary">let</span> count = <span class="text-tertiary">$state</span>(<span
              class="text-tertiary-fixed-dim">0</span
            >);
  <span class="text-secondary">let</span> doubled = <span class="text-tertiary">$derived</span
            >(count * <span class="text-tertiary-fixed-dim">2</span>);

  <span class="text-secondary">function</span> <span class="text-primary">increment</span>() {'{'}
    count += <span class="text-tertiary-fixed-dim">1</span>;
  }
&lt;/<span class="text-primary-container">script</span>&gt;

<span class="text-outline">&lt;!-- Svelte 5 logic --&gt;</span>
&lt;<span class="text-primary">button</span> <span class="text-secondary">onclick</span>={'{'}<span
              class="text-primary">increment</span
            >}&gt;
  Clicks: {'{'}count} (Doubled: {'{'}doubled})
&lt;/<span class="text-primary">button</span>&gt;</code
          ></pre>
      </div>
    </div>
  </section>

  <!-- Features Grid -->
  <section
    class="mx-auto mb-32 max-w-7xl rounded-3xl border border-outline-variant bg-surface-container-lowest px-6 py-20 sm:py-24"
  >
    <div class="mb-16 text-center">
      <span class="text-label font-bold tracking-widest text-primary uppercase"
        >{$t('home.features.eyebrow')}</span
      >
      <h2 class="mt-2 font-h2 text-h2 text-on-surface">{$t('home.features.title')}</h2>
    </div>
    <div class="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
      <div
        class="glow-hover rounded-xl border border-outline-variant bg-surface p-6 transition-all hover:border-primary/30"
      >
        <div
          class="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary-container/10 text-primary"
        >
          <ZapIcon class="size-6" aria-hidden="true" />
        </div>
        <h3 class="mb-2 font-h3 text-h3 text-on-surface">
          {$t('home.features.performance.title')}
        </h3>
        <p class="text-body-sm text-on-surface-variant">
          {$t('home.features.performance.desc')}
        </p>
      </div>

      <div
        class="glow-hover rounded-xl border border-outline-variant bg-surface p-6 transition-all hover:border-primary/30"
      >
        <div
          class="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary-container/10 text-primary"
        >
          <ShieldIcon class="size-6" aria-hidden="true" />
        </div>
        <h3 class="mb-2 font-h3 text-h3 text-on-surface">{$t('home.features.types.title')}</h3>
        <p class="text-body-sm text-on-surface-variant">
          {$t('home.features.types.desc')}
        </p>
      </div>

      <div
        class="glow-hover rounded-xl border border-outline-variant bg-surface p-6 transition-all hover:border-primary/30"
      >
        <div
          class="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary-container/10 text-primary"
        >
          <RocketIcon class="size-6" aria-hidden="true" />
        </div>
        <h3 class="mb-2 font-h3 text-h3 text-on-surface">{$t('home.features.dx.title')}</h3>
        <p class="text-body-sm text-on-surface-variant">
          {$t('home.features.dx.desc')}
        </p>
      </div>

      <div
        class="glow-hover rounded-xl border border-outline-variant bg-surface p-6 transition-all hover:border-primary/30"
      >
        <div
          class="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary-container/10 text-primary"
        >
          <CloudUploadIcon class="size-6" aria-hidden="true" />
        </div>
        <h3 class="mb-2 font-h3 text-h3 text-on-surface">{$t('home.features.deploy.title')}</h3>
        <p class="text-body-sm text-on-surface-variant">
          {$t('home.features.deploy.desc')}
        </p>
      </div>

      <div
        class="glow-hover rounded-xl border border-outline-variant bg-surface p-6 transition-all hover:border-primary/30"
      >
        <div
          class="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary-container/10 text-primary"
        >
          <BotIcon class="size-6" aria-hidden="true" />
        </div>
        <h3 class="mb-2 font-h3 text-h3 text-on-surface">{$t('home.features.ai.title')}</h3>
        <p class="text-body-sm text-on-surface-variant">
          {$t('home.features.ai.desc')}
        </p>
      </div>

      <div
        class="glow-hover rounded-xl border border-outline-variant bg-surface p-6 transition-all hover:border-primary/30"
      >
        <div
          class="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary-container/10 text-primary"
        >
          <GlobeIcon class="size-6" aria-hidden="true" />
        </div>
        <h3 class="mb-2 font-h3 text-h3 text-on-surface">{$t('home.features.product.title')}</h3>
        <p class="text-body-sm text-on-surface-variant">
          {$t('home.features.product.desc')}
        </p>
      </div>

      <div
        class="glow-hover flex flex-col justify-between gap-4 rounded-xl border border-primary/30 bg-surface p-6 transition-all hover:border-primary/60 md:col-span-2 md:flex-row md:items-center lg:col-span-3"
      >
        <div class="flex items-start gap-4">
          <div
            class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
          >
            <LayoutDashboardIcon class="size-6" aria-hidden="true" />
          </div>
          <div>
            <h3 class="mb-1 font-h3 text-h3 text-on-surface">{$t('home.features.saas.title')}</h3>
            <p class="max-w-2xl text-body-sm text-on-surface-variant">
              {$t('home.features.saas.desc')}
            </p>
          </div>
        </div>
        <a
          href={resolve('/dashboard')}
          class="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary/10 px-5 py-2.5 text-sm font-bold text-primary transition-colors hover:bg-primary/20"
        >
          {$t('home.features.saas.cta')}
        </a>
      </div>
    </div>
  </section>

  <!-- Steps Section -->
  <section class="mx-auto mb-32 max-w-5xl px-6">
    <h2 class="mb-16 text-center font-h2 text-h2 text-on-surface">{$t('home.steps.title')}</h2>
    <div class="relative">
      <div class="absolute bottom-0 left-7 top-0 hidden w-px bg-outline-variant md:block"></div>
      <div class="space-y-12">
        {#each [1, 2, 3, 4] as step (step)}
          <div class="relative flex items-start gap-6 sm:gap-8">
            <div
              class="z-10 flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-background text-lg font-bold text-primary"
            >
              {step}
            </div>
            <div class="pt-2">
              <h3 class="mb-2 font-h3 text-h3 text-on-surface">
                {$t(`home.steps.step${step}.title`)}
              </h3>
              <p class="text-body text-on-surface-variant">
                {$t(`home.steps.step${step}.desc`)}
              </p>
            </div>
          </div>
        {/each}
      </div>
    </div>
  </section>

  <!-- Final CTA Card -->
  <section class="mx-auto mb-32 max-w-5xl px-6">
    <div class="relative overflow-hidden rounded-3xl bg-primary p-10 text-center sm:p-12 md:p-16">
      <div
        class="absolute inset-0 bg-gradient-to-br from-primary via-primary-container to-secondary opacity-50"
      ></div>
      <div class="relative z-10">
        <h2 class="mb-6 font-h2 text-h2 text-white">{$t('home.cta.title')}</h2>
        <p class="mx-auto mb-8 max-w-xl text-subtitle text-primary-fixed opacity-95">
          {$t('home.cta.subtitle')}
        </p>
        <a
          href={resolve('/components')}
          class="inline-block rounded-xl bg-white px-10 py-4 text-lg font-bold text-[#3525cd] shadow-md transition-all hover:scale-105 hover:bg-white/90 active:scale-95"
        >
          {$t('home.cta.button')}
        </a>
      </div>
    </div>
  </section>
</div>
