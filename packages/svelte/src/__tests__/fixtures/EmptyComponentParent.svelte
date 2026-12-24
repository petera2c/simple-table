<script lang="ts">
  import SimpleTable from "../../SimpleTable.svelte";
  import type { SvelteColumnDef } from "../../types";
  import EmptyState from "./EmptyState.svelte";

  const columns: SvelteColumnDef[] = [
    { accessor: "name", label: "Name", width: 120, type: "string" },
  ];
</script>

<SimpleTable
  rows={[]}
  {columns}
  getRowId={(p) => String(p.row.id)}
  height="250px"
  theme="light"
  tableEmptyStateRenderer={EmptyState}
/>
