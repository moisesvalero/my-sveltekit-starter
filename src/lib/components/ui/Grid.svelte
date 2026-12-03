<script lang="ts">
  import type { Snippet } from 'svelte';

  type Props = {
    columns?: 1 | 2 | 3 | 4 | number;
    gap?: string;
    className?: string;
    children?: Snippet;
  };

  let { columns = 3, gap = '1.5rem', className = '', children }: Props = $props();

  const responsiveCols = $derived.by(() => {
    switch (columns) {
      case 1:
        return 'grid-cols-1';
      case 2:
        return 'grid-cols-1 sm:grid-cols-2';
      case 4:
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
      default:
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
    }
  });
</script>

<div class="grid {responsiveCols} {className}" style="gap: {gap};">
  {#if children}
    {@render children()}
  {/if}
</div>
