<script lang="ts">
  import { toast } from 'svelte-sonner';
  import { Button } from '$lib/components/ui/button';
  import { Input } from '$lib/components/ui/input';
  import { t } from '$lib/i18n';

  let {
    title,
    subtitle,
    action = '/api/newsletter',
    buttonLabel
  }: {
    title?: string;
    subtitle?: string;
    action?: string;
    buttonLabel?: string;
  } = $props();

  let email = $state('');
  let loading = $state(false);
  const inputId = 'newsletter-email-input';

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    loading = true;
    try {
      const res = await fetch(action, {
        method: 'POST',
        body: JSON.stringify({ email }),
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        toast.success($t('componentsPage.sections.newsletter.success'));
        email = '';
      } else {
        toast.error($t('componentsPage.sections.newsletter.error'));
      }
    } catch {
      toast.error($t('componentsPage.sections.newsletter.networkError'));
    } finally {
      loading = false;
    }
  }
</script>

<div class="flex w-full max-w-md flex-col gap-4">
  <div>
    <h3 class="text-xl font-semibold text-foreground">
      {title ?? $t('componentsPage.sections.newsletter.title')}
    </h3>
    <p class="mt-1 text-sm text-muted-foreground">
      {subtitle ?? $t('componentsPage.sections.newsletter.subtitle')}
    </p>
  </div>

  <form method="POST" {action} onsubmit={handleSubmit} class="flex flex-col gap-2 sm:flex-row">
    <label for={inputId} class="sr-only">
      {$t('componentsPage.sections.newsletter.emailLabel')}
    </label>
    <Input
      id={inputId}
      type="email"
      name="email"
      bind:value={email}
      placeholder={$t('componentsPage.sections.newsletter.placeholder')}
      required
      class="flex-1"
    />
    <Button type="submit" disabled={loading}>
      {loading
        ? $t('componentsPage.sections.newsletter.sending')
        : (buttonLabel ?? $t('componentsPage.sections.newsletter.button'))}
    </Button>
  </form>
</div>
