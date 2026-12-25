import { resolve } from "path";
import { defineConfig } from "vitest/config";

// Test the adapter against the core *source* (not the built dist) so tests run
// without a prior build step. Mirrors the path alias in tsconfig.json.
export default defineConfig({
  resolve: {
    alias: {
      "simple-table-core": resolve(__dirname, "../core/src/index.ts"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: [
      "src/__tests__/**/*.{test,spec}.{ts,tsx}",
      "../core/src/__tests__/autoSizeCellRenderer.test.ts",
      "../core/src/__tests__/autoExpandResizePinned.test.ts",
      "../core/src/__tests__/columnOwnership.test.ts",
      "../core/src/__tests__/headerCellReuse.test.ts",
      "../core/src/__tests__/columnEditorLabelReuse.test.ts",
      "../core/src/__tests__/livePropDom.test.ts",
      "../core/src/__tests__/rowHoverLastColumn.test.ts",
      "../core/src/__tests__/tableEmptyStateRenderer.test.ts",
      "../core/src/__tests__/columnPropReuse.test.ts",
      "../core/src/__tests__/parkAndStagger.test.ts",
      "../core/src/__tests__/rowFlattenPatch.test.ts",
      "../core/src/__tests__/rowGroupToggleReuse.test.ts",
      "../core/src/__tests__/rowGroupCustomCellReuse.test.ts",
      "../core/src/__tests__/rowGroupEditSelectScroll.test.ts",
      "../core/src/__tests__/horizontalScrollPhysics.test.ts",
      "../core/src/__tests__/horizontalScrollEngine.test.ts",
      "../core/src/__tests__/rowSelectionPersistsThroughSort.test.ts",
      "../core/src/__tests__/filterUsesValueGetter.test.ts",
      "../core/src/__tests__/filterIsEmptyZeroFalse.test.ts",
      "../core/src/__tests__/sortValueGetterIndexOf.test.ts",
      "../core/src/__tests__/dateEditKeepsLocalDay.test.ts",
      "../core/src/__tests__/invalidNumberEditKeepsValue.test.ts",
      "../core/src/__tests__/cellKeysScopedToTable.test.ts",
      "../core/src/__tests__/onLoadMoreLocksWhileNearBottom.test.ts",
      "../core/src/__tests__/groupedPaginationCountsParentGroups.test.ts",
      "../core/src/__tests__/filterSortResetsPage.test.ts",
      "../core/src/__tests__/nestedHeaderRenameUpdatesChild.test.ts",
      "../core/src/__tests__/columnSelectionFollowsAccessor.test.ts",
      "../core/src/__tests__/headerDropdownOpensOnHeaderClick.test.ts",
      "../core/src/__tests__/csvExportUsesFilteredView.test.ts",
      "../core/src/__tests__/headerKeyboardSort.test.ts",
      "../core/src/__tests__/headerKeyboardResize.test.ts",
      "../core/src/__tests__/tabLeavesSelectedCell.test.ts",
      "../core/src/__tests__/cellFocusVisible.test.ts",
      "../core/src/__tests__/headerAriaSortUpdates.test.ts",
      "../core/src/__tests__/emptyStateAnnounced.test.ts",
      "../core/src/__tests__/paginationNavLabel.test.ts",
      "../core/src/__tests__/loadingAriaBusy.test.ts",
      "../core/src/__tests__/keyboardMovesToBodyCell.test.ts",
      "../core/src/__tests__/closedColumnEditorNotTabbable.test.ts",
      "../core/src/__tests__/columnEditorToggleKeyboard.test.ts",
    ],
    // The vanilla core imports a CSS bundle on load. We assert on DOM classes,
    // not computed colors, so CSS processing is unnecessary here.
    css: false,
    setupFiles: ["./vitest.setup.ts"],
  },
});
