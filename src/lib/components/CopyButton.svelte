<script lang="ts">
  import { onDestroy } from 'svelte';
  import { toast } from 'svelte-sonner';
  import { Button } from '$lib/components/ui/button';
  import { t } from '$lib/i18n';

  let {
    text,
    label
  }: {
    text: string;
    label?: string;
  } = $props();

  let copied = $state(false);
  let resetTimer: ReturnType<typeof setTimeout> | undefined;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copied = false;
      }, 2000);
    } catch {
      toast.error($t('componentsPage.sections.copy.error'));
    }
  }

  onDestroy(() => {
    clearTimeout(resetTimer);
  });
</script>

<Button variant="outline" size="sm" onclick={handleCopy}>
  {#if copied}
    {$t('componentsPage.sections.copy.copied')}
  {:else}
    {label ?? $t('componentsPage.sections.copy.label')}
  {/if}
</Button>
