<script lang="ts">
  import { setContext } from "svelte";
  import SimpleTable from "../../SimpleTable.svelte";
  import type { SvelteColumnDef } from "../../types";
  import CtxCell from "./CtxCell.svelte";

  let { rows }: { rows: Array<{ id: number; name: string; score: number }> } = $props();

  setContext("st-test-host-label", "FROM_HOST");

  const columns: SvelteColumnDef[] = [
    { accessor: "name", label: "Name", width: 120, type: "string" },
    {
      accessor: "score",
      label: "Score",
      width: 120,
      type: "number",
      cellRenderer: CtxCell,
    },
  ];
</script>

<SimpleTable
  {rows}
  {columns}
  getRowId={(p) => String(p.row.id)}
  height="250px"
  theme="light"
/>
