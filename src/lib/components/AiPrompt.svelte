<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import { Textarea } from '$lib/components/ui/textarea';
  import { t } from '$lib/i18n';

  let {
    placeholder = '',
    message,
    maxLength = 999,
    onSubmit
  }: {
    placeholder?: string;
    message?: string;
    maxLength?: number;
    onSubmit?: (prompt: string) => Promise<string> | string;
  } = $props();

  let prompt = $state('');
  let reply = $state('');
  let loading = $state(false);
  let error = $state('');
  const fieldId = 'ai-prompt-textarea';

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    const cleaned = prompt.trim();
    if (!cleaned || loading) return;

    loading = true;
    error = '';
    try {
      if (onSubmit) {
        reply = await onSubmit(cleaned);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 350));
        reply = `${$t('componentsPage.sections.aiprompt.demoReply')} "${cleaned}"`;
      }
    } catch (err) {
      error = err instanceof Error ? err.message : $t('error.fallbackMessage');
    } finally {
      loading = false;
    }
  }
</script>

<form class="flex flex-col gap-3" onsubmit={handleSubmit}>
  <label for={fieldId} class="sr-only">
    {$t('componentsPage.sections.aiprompt.label')}
  </label>
  <Textarea
    id={fieldId}
    bind:value={prompt}
    {placeholder}
    rows={3}
    maxlength={maxLength}
    class="bg-background"
  />
  <div class="flex items-center justify-between gap-3">
    <Button type="submit" size="sm" disabled={loading || !prompt.trim()}>
      {loading
        ? $t('componentsPage.sections.aiprompt.thinking')
        : $t('componentsPage.sections.aiprompt.submit')}
    </Button>
    <span class="text-xs text-muted-foreground" aria-live="polite">{prompt.length}/{maxLength}</span
    >
  </div>
  {#if error}
    <p role="alert" class="text-sm text-destructive">{error}</p>
  {/if}
  {#if reply && !error}
    <div
      role="status"
      class="rounded-lg border border-border bg-background p-3 text-sm text-foreground"
    >
      {reply}
    </div>
  {:else if !error}
    <p class="text-xs text-muted-foreground">
      {message ?? $t('componentsPage.sections.aiprompt.hint')}
    </p>
  {/if}
</form>
