<script lang="ts">
  import { untrack } from 'svelte';
  import { toast } from 'svelte-sonner';
  import { resolve } from '$app/paths';
  import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
  import Building2Icon from '@lucide/svelte/icons/building-2';
  import CoinsIcon from '@lucide/svelte/icons/coins';
  import CreditCardIcon from '@lucide/svelte/icons/credit-card';
  import ShieldCheckIcon from '@lucide/svelte/icons/shield-check';
  import UserIcon from '@lucide/svelte/icons/user';
  import ZapIcon from '@lucide/svelte/icons/zap';
  import { Button } from '$lib/components/ui/button';
  import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
  } from '$lib/components/ui/card';
  import { t } from '$lib/i18n';
  import { CREDIT_PACKS, type CreditPack } from '$lib/payments/config';

  let {
    data
  }: {
    data: {
      isDemoMode: boolean;
      balance: number;
      account: {
        role: string;
        emailVerified: boolean;
        twoFactorEnabled: boolean;
        organizationName: string;
      };
    };
  } = $props();

  let currentBalance = $state(untrack(() => data.balance));

  $effect(() => {
    currentBalance = data.balance;
  });

  function handleSimulateConsume() {
    if (currentBalance < 25) {
      toast.error($t('dashboard.credits.insufficientToast'));
      return;
    }
    currentBalance -= 25;
    toast.info($t('dashboard.credits.consumedToast'));
  }

  function handleSelectPack(pack: CreditPack) {
    if (data.isDemoMode) {
      currentBalance += pack.credits;
      toast.success(
        `${$t('dashboard.credits.purchasedToast')}: +${pack.credits} ${$t('dashboard.credits.unitLower')}`
      );
    } else {
      toast.info($t('dashboard.credits.checkoutNotice'));
    }
  }
</script>

<div class="min-h-screen bg-background text-foreground">
  <div class="border-b border-border bg-card/60 px-6 py-4 backdrop-blur-xs">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <a
          href={resolve('/')}
          class="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon class="size-4" aria-hidden="true" />
          <span>{$t('dashboard.backHome')}</span>
        </a>
        <span class="text-border" aria-hidden="true">/</span>
        <span class="font-semibold">{$t('dashboard.breadcrumb')}</span>
      </div>

      <span
        class="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400"
      >
        <ZapIcon class="size-3.5" aria-hidden="true" />
        {$t('dashboard.badge')}
      </span>
    </div>
  </div>

  <div class="mx-auto max-w-6xl space-y-8 px-6 py-10">
    {#if data.isDemoMode}
      <div
        role="status"
        class="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200"
      >
        {$t('dashboard.demoBanner')}
      </div>
    {/if}

    <div>
      <h1 class="text-3xl font-bold tracking-tight text-foreground">{$t('dashboard.title')}</h1>
      <p class="mt-1 text-sm text-muted-foreground">
        {$t('dashboard.subtitle')}
      </p>
    </div>

    <div class="grid gap-6 md:grid-cols-3">
      <Card>
        <CardHeader class="flex flex-row items-center gap-3 space-y-0">
          <div class="rounded-lg bg-orange-500/10 p-2.5 text-orange-600 dark:text-orange-400">
            <UserIcon class="size-5" aria-hidden="true" />
          </div>
          <div>
            <CardTitle class="text-base">{$t('dashboard.session.title')}</CardTitle>
            <CardDescription class="text-xs">{$t('dashboard.session.subtitle')}</CardDescription>
          </div>
        </CardHeader>
        <CardContent class="space-y-3 text-sm">
          <div class="rounded-lg bg-muted p-3">
            <div class="text-xs text-muted-foreground">{$t('dashboard.session.roleLabel')}</div>
            <div class="font-medium">{data.account.role}</div>
          </div>
          <div class="rounded-lg bg-muted p-3">
            <div class="text-xs text-muted-foreground">{$t('dashboard.session.statusLabel')}</div>
            <div class="font-medium text-emerald-700 dark:text-emerald-400">
              {data.account.emailVerified
                ? $t('dashboard.session.statusVerified')
                : $t('dashboard.session.statusUnverified')}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center gap-3 space-y-0">
          <div class="rounded-lg bg-blue-500/10 p-2.5 text-blue-600 dark:text-blue-400">
            <Building2Icon class="size-5" aria-hidden="true" />
          </div>
          <div>
            <CardTitle class="text-base">{$t('dashboard.org.title')}</CardTitle>
            <CardDescription class="text-xs">{$t('dashboard.org.subtitle')}</CardDescription>
          </div>
        </CardHeader>
        <CardContent class="space-y-3 text-sm">
          <div class="rounded-lg bg-muted p-3">
            <div class="text-xs text-muted-foreground">{$t('dashboard.org.teamLabel')}</div>
            <div class="font-medium">{data.account.organizationName}</div>
          </div>
          <div class="rounded-lg bg-muted p-3">
            <div class="text-xs text-muted-foreground">{$t('dashboard.org.membersLabel')}</div>
            <div class="font-medium">{$t('dashboard.org.membersCount')}</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center gap-3 space-y-0">
          <div class="rounded-lg bg-emerald-500/10 p-2.5 text-emerald-600 dark:text-emerald-400">
            <ShieldCheckIcon class="size-5" aria-hidden="true" />
          </div>
          <div>
            <CardTitle class="text-base">{$t('dashboard.twoFactor.title')}</CardTitle>
            <CardDescription class="text-xs">{$t('dashboard.twoFactor.subtitle')}</CardDescription>
          </div>
        </CardHeader>
        <CardContent class="space-y-3 text-sm">
          <div class="rounded-lg bg-muted p-3">
            <div class="text-xs text-muted-foreground">{$t('dashboard.twoFactor.statusLabel')}</div>
            <div class="font-medium text-emerald-700 dark:text-emerald-400">
              {data.account.twoFactorEnabled
                ? $t('dashboard.twoFactor.enabled')
                : $t('dashboard.twoFactor.disabled')}
            </div>
          </div>
          <div class="rounded-lg bg-muted p-3">
            <div class="text-xs text-muted-foreground">{$t('dashboard.twoFactor.codesLabel')}</div>
            <div class="font-medium">{$t('dashboard.twoFactor.codesCount')}</div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div class="flex items-center gap-3">
          <div class="rounded-lg bg-amber-500/10 p-2.5 text-amber-600 dark:text-amber-400">
            <CoinsIcon class="size-5" aria-hidden="true" />
          </div>
          <div>
            <CardTitle class="text-lg">{$t('dashboard.credits.title')}</CardTitle>
            <CardDescription>{$t('dashboard.credits.subtitle')}</CardDescription>
          </div>
        </div>

        <div class="flex items-center gap-4 sm:text-right">
          <div>
            <div class="text-xs text-muted-foreground">
              {$t('dashboard.credits.availableLabel')}
            </div>
            <div class="text-2xl font-bold">
              {currentBalance}
              {$t('dashboard.credits.unit')}
            </div>
          </div>
          {#if data.isDemoMode}
            <Button variant="outline" size="sm" onclick={handleSimulateConsume}>
              {$t('dashboard.credits.consumeDemo')}
            </Button>
          {/if}
        </div>
      </CardHeader>

      <CardContent>
        <h2 class="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          {$t('dashboard.credits.packsTitle')}
        </h2>
        <div class="mt-4 grid gap-4 sm:grid-cols-3">
          {#each CREDIT_PACKS as pack (pack.id)}
            <div
              class="flex flex-col justify-between rounded-xl border border-border bg-muted/40 p-4"
            >
              <div>
                <div class="font-medium text-foreground">{pack.name}</div>
                <div class="mt-1 text-2xl font-bold text-primary">
                  {pack.credits}
                  <span class="text-xs font-normal text-muted-foreground"
                    >{$t('dashboard.credits.unitLower')}</span
                  >
                </div>
                <p class="mt-1 text-xs text-muted-foreground">
                  ${(pack.priceInCents / 100).toFixed(2)}
                  {$t('dashboard.credits.oneTimePayment')}
                </p>
              </div>

              <div class="mt-5">
                <Button variant="outline" class="w-full" onclick={() => handleSelectPack(pack)}>
                  <CreditCardIcon class="mr-1.5 size-3.5" aria-hidden="true" />
                  {$t('dashboard.credits.buyWithPolar')}
                </Button>
              </div>
            </div>
          {/each}
        </div>
      </CardContent>
    </Card>
  </div>
</div>
