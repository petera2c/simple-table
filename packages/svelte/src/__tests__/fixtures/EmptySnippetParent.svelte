<script lang="ts">
  import SimpleTable from "../../SimpleTable.svelte";
  import type { SvelteColumnDef } from "../../types";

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
>
  {#snippet empty()}
    <div class="empty-snippet">No people yet</div>
  {/snippet}
</SimpleTable>
