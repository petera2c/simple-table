/**
 * Package information constants for table libraries
 * Single source of truth for bundle sizes, pricing, and URLs
 *
 * Bundle sizes (measured 2026-12-01, see BUNDLE_SIZE_METHOD below and
 * scripts/bundle-size/README.md): each library renders a small sortable,
 * paginated table in a test app bundled with esbuild (minify, production,
 * browser ESM). We gzip the JS (level 9) and subtract an empty app of the
 * same framework, so React/Vue themselves are not counted. CSS files are not
 * counted. Angular figures use Angular CLI production builds ("estimated
 * transfer size" of the app minus an empty app).
 */

export const BUNDLE_SIZE_MEASURED_ON = "2026-12-01";

export const BUNDLE_SIZE_METHOD =
  "Measured December 2026 in our test builds: each library renders a small sortable, paginated table, bundled with esbuild (minified, production mode) and gzipped. We subtract an empty app of the same framework, so React or Vue themselves are not counted, and CSS files are left out. Angular figures come from Angular CLI production builds (estimated transfer size minus an empty app).";

/**
 * Simple Table 4.3.4 in our test build (JS, gzipped, framework excluded).
 * React is larger because @simple-table/react 4.3.4 imports react-dom/server
 * (about 62 kB gzipped of that figure). styles.css adds about 9 kB gzipped.
 */
export const SIMPLE_TABLE_SIZES = {
  version: "4.3.4",
  core: "~114 kB",
  coreKB: 114,
  react: "~180 kB",
  reactKB: 180,
  vue: "~116 kB",
  vueKB: 116,
  svelte: "~119 kB",
  svelteKB: 119,
  solid: "~122 kB",
  solidKB: 122,
  angular: "~103 kB",
  angularKB: 103,
  css: "~9 kB",
  cssKB: 9,
} as const;

/** Simple Table size per framework hub id (same keys as HubFrameworkId). */
export const SIMPLE_TABLE_SIZE_BY_FRAMEWORK: Record<
  "react" | "vue" | "angular" | "svelte" | "solid" | "vanilla",
  string
> = {
  react: SIMPLE_TABLE_SIZES.react,
  vue: SIMPLE_TABLE_SIZES.vue,
  angular: SIMPLE_TABLE_SIZES.angular,
  svelte: SIMPLE_TABLE_SIZES.svelte,
  solid: SIMPLE_TABLE_SIZES.solid,
  vanilla: SIMPLE_TABLE_SIZES.core,
};

export interface PackageInfo {
  name: string;
  npmPackage: string;
  version?: string;
  bundleSizeMinGzip: string;
  bundleSizeMinGzipKB: number;
  bundlePhobiaUrl: string;
  pricing: {
    free: boolean;
    cost?: string;
    hasFreeTier?: boolean;
    paidTier?: {
      name: string;
      pricePerDeveloperPerYear: number;
      /** True when the price is a one-time perpetual licence rather than a yearly fee. */
      perpetual?: boolean;
      additionalInfo?: string;
    };
  };
  officialWebsite?: string;
}

// Simple Table
export const SIMPLE_TABLE_INFO: PackageInfo = {
  name: "Simple Table",
  npmPackage: "simple-table-core",
  version: "4.3.4",
  // React adapter figure, since most comparison pages that use this constant are React pages.
  bundleSizeMinGzip: SIMPLE_TABLE_SIZES.react,
  bundleSizeMinGzipKB: SIMPLE_TABLE_SIZES.reactKB,
  bundlePhobiaUrl: "https://www.npmjs.com/package/@simple-table/react",
  pricing: {
    free: true,
    hasFreeTier: true,
  },
  officialWebsite: "https://www.simple-table.com",
};

// AG Grid
export const AG_GRID_COMMUNITY_INFO: PackageInfo = {
  name: "AG Grid Community",
  npmPackage: "ag-grid-community",
  // Measured ag-grid-react + AllCommunityModule, 36.3.
  bundleSizeMinGzip: "~349 kB",
  bundleSizeMinGzipKB: 349,
  bundlePhobiaUrl: "https://www.npmjs.com/package/ag-grid-community",
  pricing: {
    free: true,
  },
  officialWebsite: "https://www.ag-grid.com",
};

export const AG_GRID_ENTERPRISE_INFO: PackageInfo = {
  name: "AG Grid Enterprise",
  npmPackage: "ag-grid-enterprise",
  // Measured ag-grid-react + AllEnterpriseModule, 36.3 (includes community).
  bundleSizeMinGzip: "~787 kB",
  bundleSizeMinGzipKB: 787,
  bundlePhobiaUrl: "https://www.npmjs.com/package/ag-grid-enterprise",
  pricing: {
    free: false,
    paidTier: {
      name: "Enterprise",
      pricePerDeveloperPerYear: 999,
      perpetual: true,
      additionalInfo: "Per-developer license; perpetual with 1 year of updates (see AG Grid pricing)",
    },
  },
  officialWebsite: "https://www.ag-grid.com/license-pricing",
};

/** AG Grid Enterprise with all modules in a React test build (includes community). */
export const AG_GRID_TOTAL_SIZE = "~787 kB";
export const AG_GRID_TOTAL_SIZE_KB = 787;

// TanStack Table
export const TANSTACK_TABLE_INFO: PackageInfo = {
  name: "TanStack Table",
  npmPackage: "@tanstack/react-table",
  // Measured v9.3 headless: sorting, filtering, pagination features; no UI or virtualization.
  bundleSizeMinGzip: "~15 kB",
  bundleSizeMinGzipKB: 15,
  bundlePhobiaUrl: "https://www.npmjs.com/package/@tanstack/react-table",
  pricing: {
    free: true,
  },
  officialWebsite: "https://tanstack.com/table",
};

// Handsontable
export const HANDSONTABLE_INFO: PackageInfo = {
  name: "Handsontable",
  npmPackage: "handsontable",
  // Measured 19.0 with registerAllModules + React wrapper.
  bundleSizeMinGzip: "~738 kB",
  bundleSizeMinGzipKB: 738,
  bundlePhobiaUrl: "https://www.npmjs.com/package/handsontable",
  pricing: {
    free: false,
    paidTier: {
      name: "Standard",
      pricePerDeveloperPerYear: 999,
      additionalInfo: "Hobby license free for non-commercial use; Priority from $1,299/developer",
    },
  },
  officialWebsite: "https://handsontable.com/pricing",
};

// Material-UI Table (MRT)
export const MATERIAL_REACT_TABLE_INFO: PackageInfo = {
  name: "Material React Table",
  npmPackage: "material-react-table",
  // Measured 3.2 including the MUI and Emotion code it pulls in.
  bundleSizeMinGzip: "~264 kB",
  bundleSizeMinGzipKB: 264,
  bundlePhobiaUrl: "https://www.npmjs.com/package/material-react-table",
  pricing: {
    free: true,
  },
  officialWebsite: "https://www.material-react-table.com",
};

// MUI X Data Grid (Community)
export const MUI_X_DATA_GRID_INFO: PackageInfo = {
  name: "MUI X Data Grid",
  npmPackage: "@mui/x-data-grid",
  version: "9.19.0",
  // Measured 2026-12-03: @mui/x-data-grid 9.19 Community DataGrid with pagination, including the
  // @mui/material and Emotion code it pulls in. Pro and Premium are separate commercial packages.
  bundleSizeMinGzip: "~243 kB",
  bundleSizeMinGzipKB: 243,
  bundlePhobiaUrl: "https://www.npmjs.com/package/@mui/x-data-grid",
  pricing: {
    free: true,
    hasFreeTier: true,
  },
  officialWebsite: "https://mui.com/x/introduction/licensing/",
};

// react-data-grid (Adazzle)
export const REACT_DATA_GRID_INFO: PackageInfo = {
  name: "react-data-grid",
  npmPackage: "react-data-grid",
  version: "7.0.0-beta.64",
  // Measured 2026-12-03: basic DataGrid with two columns. 7.0.0-beta.64 is the npm "latest" tag.
  bundleSizeMinGzip: "~24 kB",
  bundleSizeMinGzipKB: 24,
  bundlePhobiaUrl: "https://www.npmjs.com/package/react-data-grid",
  pricing: {
    free: true,
  },
};

// react-virtualized
export const REACT_VIRTUALIZED_INFO: PackageInfo = {
  name: "react-virtualized",
  npmPackage: "react-virtualized",
  version: "10.0.2",
  // Measured 2026-12-03: Table and Column only.
  bundleSizeMinGzip: "~11 kB",
  bundleSizeMinGzipKB: 11,
  bundlePhobiaUrl: "https://www.npmjs.com/package/react-virtualized",
  pricing: {
    free: true,
  },
};

// Ant Design Table
export const ANT_DESIGN_TABLE_INFO: PackageInfo = {
  name: "Ant Design Table",
  npmPackage: "antd",
  // Measured 6.7 Table component only (tree-shaken), not the whole antd package.
  bundleSizeMinGzip: "~212 kB",
  bundleSizeMinGzipKB: 212,
  bundlePhobiaUrl: "https://www.npmjs.com/package/antd",
  pricing: {
    free: true,
  },
  officialWebsite: "https://ant.design/components/table",
};

// Syncfusion DataGrid
export const SYNCFUSION_GRID_INFO: PackageInfo = {
  name: "Syncfusion DataGrid",
  npmPackage: "@syncfusion/ej2-grids",
  // Measured 35.2 React grid with Page, Sort, Filter modules.
  bundleSizeMinGzip: "~1.1 MB",
  bundleSizeMinGzipKB: 1125,
  bundlePhobiaUrl: "https://www.npmjs.com/package/@syncfusion/ej2-grids",
  pricing: {
    free: false,
    cost: "Custom quote",
    hasFreeTier: true,
  },
  officialWebsite: "https://www.syncfusion.com/react-components/react-data-grid",
};

// Tabulator
export const TABULATOR_INFO: PackageInfo = {
  name: "Tabulator",
  npmPackage: "tabulator-tables",
  // Measured 6.7 TabulatorFull, vanilla JS.
  bundleSizeMinGzip: "~106 kB",
  bundleSizeMinGzipKB: 106,
  bundlePhobiaUrl: "https://www.npmjs.com/package/tabulator-tables",
  pricing: {
    free: true,
  },
  officialWebsite: "http://tabulator.info",
};

// React wrapper for Tabulator
export const REACT_TABULATOR_INFO: PackageInfo = {
  name: "React Tabulator",
  npmPackage: "react-tabulator",
  // Measured 0.21 wrapper on top of tabulator-tables.
  bundleSizeMinGzip: "~7 kB",
  bundleSizeMinGzipKB: 7,
  bundlePhobiaUrl: "https://www.npmjs.com/package/react-tabulator",
  pricing: {
    free: true,
  },
  officialWebsite: "http://tabulator.info/docs/5.5/frameworks#react",
};

/** react-tabulator plus tabulator-tables in a React test build. */
export const TABULATOR_TOTAL_SIZE = "~113 kB";
export const TABULATOR_TOTAL_SIZE_KB = 113;

// ka-table
export const KA_TABLE_INFO: PackageInfo = {
  name: "ka-table",
  npmPackage: "ka-table",
  // Measured 13.0.
  bundleSizeMinGzip: "~31 kB",
  bundleSizeMinGzipKB: 31,
  bundlePhobiaUrl: "https://www.npmjs.com/package/ka-table",
  pricing: {
    free: true,
  },
  officialWebsite: "https://ka-table.com",
};

// Mantine DataTable
export const MANTINE_DATATABLE_INFO: PackageInfo = {
  name: "Mantine DataTable",
  npmPackage: "mantine-datatable",
  // Measured 9.8 including the @mantine/core code it pulls in.
  bundleSizeMinGzip: "~81 kB",
  bundleSizeMinGzipKB: 81,
  bundlePhobiaUrl: "https://www.npmjs.com/package/mantine-datatable",
  pricing: {
    free: true,
  },
  officialWebsite: "https://icflorescu.github.io/mantine-datatable/",
};

// MUI-Datatables
export const MUI_DATATABLES_INFO: PackageInfo = {
  name: "MUI-Datatables",
  npmPackage: "mui-datatables",
  // Measured 4.3 including the MUI code it pulls in.
  bundleSizeMinGzip: "~234 kB",
  bundleSizeMinGzipKB: 234,
  bundlePhobiaUrl: "https://www.npmjs.com/package/mui-datatables",
  pricing: {
    free: true,
  },
  officialWebsite: "https://github.com/gregnb/mui-datatables",
};

// React Data Table Component
export const REACT_DATA_TABLE_COMPONENT_INFO: PackageInfo = {
  name: "React Data Table Component",
  npmPackage: "react-data-table-component",
  // Measured 8.13.
  bundleSizeMinGzip: "~40 kB",
  bundleSizeMinGzipKB: 40,
  bundlePhobiaUrl: "https://www.npmjs.com/package/react-data-table-component",
  pricing: {
    free: true,
  },
  officialWebsite: "https://react-data-table-component.netlify.app",
};

// React Table Library
export const REACT_TABLE_LIBRARY_INFO: PackageInfo = {
  name: "React Table Library",
  npmPackage: "@table-library/react-table-library",
  // Measured 4.1 compact table + sort, including Emotion.
  bundleSizeMinGzip: "~23 kB",
  bundleSizeMinGzipKB: 23,
  bundlePhobiaUrl: "https://www.npmjs.com/package/@table-library/react-table-library",
  pricing: {
    free: true,
  },
  officialWebsite: "https://react-table-library.com",
};

// RSuite Table
export const RSUITE_TABLE_INFO: PackageInfo = {
  name: "RSuite Table",
  npmPackage: "rsuite-table",
  // Measured 5.19.
  bundleSizeMinGzip: "~43 kB",
  bundleSizeMinGzipKB: 43,
  bundlePhobiaUrl: "https://www.npmjs.com/package/rsuite-table",
  pricing: {
    free: true,
  },
  officialWebsite: "https://rsuitejs.com/components/table",
};

// DevExtreme React Grid (Commercial)
export const DEVEXTREME_GRID_INFO: PackageInfo = {
  name: "DevExtreme React Grid",
  npmPackage: "devextreme-react",
  bundleSizeMinGzip: "N/A",
  bundleSizeMinGzipKB: 0,
  bundlePhobiaUrl: "",
  pricing: {
    free: false,
    cost: "$899/year",
  },
  officialWebsite: "https://js.devexpress.com/React/",
};

// KendoReact Grid (Commercial)
export const KENDOREACT_GRID_INFO: PackageInfo = {
  name: "KendoReact Grid",
  npmPackage: "@progress/kendo-react-grid",
  bundleSizeMinGzip: "N/A",
  bundleSizeMinGzipKB: 0,
  bundlePhobiaUrl: "",
  pricing: {
    free: false,
    cost: "$649-$1,199/year",
    hasFreeTier: true,
  },
  officialWebsite: "https://www.telerik.com/kendo-react-ui",
};

// Smart React Grid (Commercial)
export const SMART_GRID_INFO: PackageInfo = {
  name: "Smart React Grid",
  npmPackage: "smart-webcomponents-react",
  bundleSizeMinGzip: "N/A",
  bundleSizeMinGzipKB: 0,
  bundlePhobiaUrl: "",
  pricing: {
    free: false,
    cost: "$399-$1,499",
    hasFreeTier: true,
  },
  officialWebsite: "https://www.htmlelements.com/react/grid/",
};

// Helper function to get total bundle size
export function getTotalBundleSize(packages: PackageInfo[]): string {
  const totalKB = packages.reduce((sum, pkg) => sum + pkg.bundleSizeMinGzipKB, 0);
  return `~${Math.round(totalKB)} kB`;
}

// Helper function to get pricing info
export function getPricingString(packageInfo: PackageInfo): string {
  if (packageInfo.pricing.free && !packageInfo.pricing.paidTier) {
    return "Free";
  }
  if (packageInfo.pricing.paidTier) {
    const tier = packageInfo.pricing.paidTier;
    return tier.perpetual
      ? `$${tier.pricePerDeveloperPerYear}/developer (perpetual)`
      : `$${tier.pricePerDeveloperPerYear}/developer/year`;
  }
  if (packageInfo.pricing.cost) {
    return packageInfo.pricing.cost;
  }
  return "Unknown";
}
