<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    snippet,
    rendererProps,
  }: {
    snippet: Snippet<[Record<string, any>]> | Snippet;
    rendererProps?: Record<string, any>;
  } = $props();
</script>

{#if rendererProps}
  {@render snippet(rendererProps)}
{:else}
  {@render snippet()}
{/if}
