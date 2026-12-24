<script lang="ts">
  import { getContext, setContext } from "svelte";
  import SimpleTable from "../../SimpleTable.svelte";
  import type { SvelteColumnDef } from "../../types";

  let { rows }: { rows: Array<{ id: number; name: string; score: number }> } = $props();

  setContext("st-test-host-label", "FROM_HOST");
  const label = getContext<string>("st-test-host-label") ?? "DEFAULT_NO_PROVIDER";

  const columns: SvelteColumnDef[] = [
    { accessor: "name", label: "Name", width: 120, type: "string" },
    { accessor: "score", label: "Score", width: 120, type: "number" },
  ];
</script>

<SimpleTable
  {rows}
  {columns}
  getRowId={(p) => String(p.row.id)}
  height="250px"
  theme="light"
>
  {#snippet cell(props)}
    <span class="snippet-cell">{label}:{String(props.value)}</span>
  {/snippet}
</SimpleTable>
