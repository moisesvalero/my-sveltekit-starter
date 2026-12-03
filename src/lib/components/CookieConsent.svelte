<script lang="ts">
  import { onMount } from 'svelte';
  import { fade } from 'svelte/transition';
  import { toast } from 'svelte-sonner';
  import { resolve } from '$app/paths';
  import { Button } from '$lib/components/ui/button';
  import { t } from '$lib/i18n';

  let show = $state(false);

  onMount(() => {
    if (typeof localStorage === 'undefined' || localStorage.getItem('cookies_accepted')) {
      return;
    }

    const timer = setTimeout(() => {
      show = true;
    }, 800);

    return () => clearTimeout(timer);
  });

  function acceptAll() {
    localStorage.setItem('cookies_accepted', 'all');
    show = false;
    toast.success($t('layout.cookies.savedAll'));
  }

  function acceptNecessary() {
    localStorage.setItem('cookies_accepted', 'necessary');
    show = false;
    toast.info($t('layout.cookies.savedNecessary'));
  }
</script>

{#if show}
  <div
    role="region"
    aria-label={$t('layout.cookies.bannerLabel')}
    class="fixed inset-x-0 bottom-0 z-[9997] border-t border-border bg-background/95 px-6 py-4 shadow-lg backdrop-blur-md"
    transition:fade={{ duration: 250 }}
  >
    <div class="mx-auto flex max-w-[900px] flex-wrap items-center justify-between gap-4">
      <p class="m-0 text-sm text-muted-foreground">
        {$t('layout.cookies.message')}
        <a href={resolve('/politica-cookies')} class="font-medium text-primary underline">
          {$t('layout.cookies.policy')}
        </a>.
      </p>
      <div class="flex shrink-0 gap-2">
        <Button variant="secondary" size="sm" onclick={acceptNecessary}>
          {$t('layout.cookies.necessary')}
        </Button>
        <Button size="sm" onclick={acceptAll}>{$t('layout.cookies.all')}</Button>
      </div>
    </div>
  </div>
{/if}
