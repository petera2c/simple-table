<script lang="ts">
  import { getContext } from "svelte";

  let { value: _value }: { value?: unknown } = $props();
  const label = getContext<string>("st-test-host-label") ?? "DEFAULT_NO_PROVIDER";
</script>

<span class="ctx-cell">{label}</span>
