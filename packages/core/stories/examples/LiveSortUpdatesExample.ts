/**
 * Live sort updates: rows animate into sorted position as scores tick.
 */
import type { ColumnDef, TableAPI } from "../../src/index";
import { renderVanillaTable, addParagraph } from "../utils";
import { defaultVanillaArgs, type UniversalVanillaArgs } from "../vanillaStoryConfig";

type LiveSortRow = {
  id: number;
  name: string;
  score: number;
};

const HEADERS: ColumnDef<LiveSortRow>[] = [
  { accessor: "name", label: "Name", width: 180, sortable: true, type: "string" },
  { accessor: "score", label: "Score", width: 120, sortable: true, type: "number" },
];

const ROWS: LiveSortRow[] = [
  { id: 1, name: "Ada", score: 92 },
  { id: 2, name: "Grace", score: 81 },
  { id: 3, name: "Alan", score: 74 },
  { id: 4, name: "Katherine", score: 68 },
  { id: 5, name: "Margaret", score: 61 },
  { id: 6, name: "Edsger", score: 55 },
  { id: 7, name: "Barbara", score: 47 },
  { id: 8, name: "Donald", score: 39 },
  { id: 9, name: "Radia", score: 28 },
  { id: 10, name: "Tim", score: 16 },
];

const TICK_MS = 800;

export const liveSortUpdatesExampleDefaults = {
  cellUpdateFlash: true,
  height: "400px",
};

function startScoreTicker(getApi: () => TableAPI<LiveSortRow> | null | undefined): () => void {
  let isActive = true;

  const tick = () => {
    if (!isActive) return;
    const api = getApi();
    if (!api) return;
    const visible = api.getVisibleRows();
    if (visible.length === 0) return;
    const pick = visible[Math.floor(Math.random() * visible.length)];
    if (!pick) return;
    api.updateData({
      accessor: "score",
      rowId: pick.row.id,
      newValue: Math.floor(Math.random() * 100) + 1,
    });
  };

  const intervalId = setInterval(tick, TICK_MS);
  return () => {
    isActive = false;
    clearInterval(intervalId);
  };
}

export function renderLiveSortUpdatesExample(args?: Partial<UniversalVanillaArgs>): HTMLElement {
  const options = { ...defaultVanillaArgs, ...liveSortUpdatesExampleDefaults, ...args };
  const { wrapper, h2, tableContainer, table } = renderVanillaTable<LiveSortRow>(HEADERS, ROWS, {
    ...options,
    getRowId: ({ row }) => row.id,
  });

  h2.textContent = "Live Sort Updates";
  addParagraph(
    wrapper,
    "Sorted by score. Live ticks change scores, and rows animate into their new sorted positions.",
    tableContainer,
  );

  void table.getAPI().applySortState({ accessor: "score", direction: "desc" });

  const stopTicker = startScoreTicker(() => table.getAPI());
  const originalDestroy = table.destroy.bind(table);
  table.destroy = () => {
    stopTicker();
    originalDestroy();
  };

  const observer = new MutationObserver(() => {
    if (!document.body.contains(wrapper)) {
      stopTicker();
      observer.disconnect();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });

  return wrapper;
}
