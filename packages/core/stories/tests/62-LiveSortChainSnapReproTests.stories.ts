/**
 * LIVE SORT CHAIN SNAP REPRO
 *
 * A sort slide waits two frames before the CSS transition starts, and live
 * updates treat that wait as idle. The next update starts another sort,
 * snapshots logical tops instead of the inverted visual positions, and rows
 * jump.
 *
 * Manual: open this story, click "Run live reorder chain", watch rows.
 */

import type { Meta } from "@storybook/html";
import type { ColumnDef, TableAPI } from "../../src/index";
import { addControlPanel, addParagraph, renderVanillaTable } from "../utils";

const meta: Meta = {
  title: "Tests/62 - Live Sort Chain Snap Repro",
  parameters: {
    layout: "fullscreen",
    chromatic: { disableSnapshot: true },
    docs: {
      description: {
        component:
          "Click the button to fire a rapid chain of live score changes on a sorted table. Rows should slide; the bug makes them jump.",
      },
    },
  },
};

export default meta;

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
  { id: 1, name: "Ada", score: 100 },
  { id: 2, name: "Grace", score: 90 },
  { id: 3, name: "Alan", score: 80 },
  { id: 4, name: "Katherine", score: 70 },
  { id: 5, name: "Margaret", score: 60 },
  { id: 6, name: "Edsger", score: 50 },
  { id: 7, name: "Barbara", score: 40 },
  { id: 8, name: "Donald", score: 30 },
  { id: 9, name: "Radia", score: 20 },
  { id: 10, name: "Tim", score: 10 },
  { id: 11, name: "Hedy", score: 9 },
  { id: 12, name: "Ken", score: 8 },
];

const CHAIN_STEPS = 16;

const waitFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));

const bumpLastRowToTop = (api: TableAPI<LiveSortRow>, step: number) => {
  const visible = api.getVisibleRows();
  const first = visible[0]?.row;
  const last = visible[visible.length - 1]?.row;
  if (!first || !last) return;
  api.updateData({
    accessor: "score",
    rowId: last.id,
    newValue: first.score + 10 + step,
  });
};

export const ChainSnap = {
  render: () => {
    const { wrapper, h2, tableContainer, table } = renderVanillaTable<LiveSortRow>(HEADERS, ROWS, {
      getRowId: ({ row }) => row.id,
      height: "480px",
      initialSortColumn: "score",
      initialSortDirection: "desc",
      animations: { enabled: true },
      cellUpdateFlash: true,
    });

    h2.textContent = "Live sort chain snap repro";
    addParagraph(
      wrapper,
      "Sorted by score. Click the button: sixteen live score changes fire one animation frame apart, fast enough to land while a sort slide is still inverted. Watch whether rows slide or jump.",
      tableContainer,
    );

    addControlPanel(
      wrapper,
      [
        {
          heading: "Live updates",
          buttons: [
            {
              label: "Run live reorder chain",
              onClick: () => {
                void (async () => {
                  const api = table.getAPI();
                  for (let step = 0; step < CHAIN_STEPS; step++) {
                    bumpLastRowToTop(api, step);
                    await waitFrame();
                  }
                })();
              },
            },
          ],
        },
      ],
      tableContainer,
    );

    return wrapper;
  },
};
