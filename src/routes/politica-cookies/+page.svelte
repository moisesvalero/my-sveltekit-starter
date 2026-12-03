<script lang="ts">
  import { resolve } from '$app/paths';
  import { Button } from '$lib/components/ui/button';
  import Container from '$lib/components/ui/Container.svelte';
  import Heading from '$lib/components/ui/Heading.svelte';
  import Section from '$lib/components/ui/Section.svelte';
  import Text from '$lib/components/ui/Text.svelte';
  import { t } from '$lib/i18n';
</script>

<Section variant="soft">
  <Container className="max-w-3xl">
    <div class="space-y-8">
      <Heading
        level={1}
        eyebrow={$t('cookiePolicy.eyebrow')}
        title={$t('cookiePolicy.title')}
        kicker={$t('cookiePolicy.subtitle')}
      />

      <div class="space-y-5 rounded-xl border border-border bg-background p-6 shadow-sm">
        <div class="space-y-2">
          <h2 class="text-xl font-semibold text-foreground">
            {$t('cookiePolicy.sections.used.title')}
          </h2>
          <Text>{$t('cookiePolicy.sections.used.body')}</Text>
        </div>

        <div class="space-y-2">
          <h2 class="text-xl font-semibold text-foreground">
            {$t('cookiePolicy.sections.optional.title')}
          </h2>
          <Text>{$t('cookiePolicy.sections.optional.body')}</Text>
        </div>

        <div class="space-y-2">
          <h2 class="text-xl font-semibold text-foreground">
            {$t('cookiePolicy.sections.control.title')}
          </h2>
          <Text>{$t('cookiePolicy.sections.control.body')}</Text>
        </div>
      </div>

      <Button href={resolve('/')}>{$t('cookiePolicy.backHome')}</Button>
    </div>
  </Container>
</Section>
