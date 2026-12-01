import {
  AG_GRID_COMMUNITY_INFO,
  AG_GRID_ENTERPRISE_INFO,
  AG_GRID_TOTAL_SIZE,
  AG_GRID_TOTAL_SIZE_KB,
  ANT_DESIGN_TABLE_INFO,
  BUNDLE_SIZE_MEASURED_ON,
  BUNDLE_SIZE_METHOD,
  HANDSONTABLE_INFO,
  MATERIAL_REACT_TABLE_INFO,
  SIMPLE_TABLE_SIZES,
  TANSTACK_TABLE_INFO,
} from "@/constants/packageInfo";

export interface BundleBenchmarkRow {
  library: string;
  packageName: string;
  sizeLabel: string;
  sizeKB: number;
  notes: string;
  bundlePhobiaUrl: string;
  pricingNote: string;
}

/** Measured React test-build sizes from packageInfo (JS, gzipped, React excluded). */
export const BUNDLE_BENCHMARK_ROWS: BundleBenchmarkRow[] = [
  {
    library: "TanStack Table",
    packageName: TANSTACK_TABLE_INFO.npmPackage,
    sizeLabel: TANSTACK_TABLE_INFO.bundleSizeMinGzip,
    sizeKB: TANSTACK_TABLE_INFO.bundleSizeMinGzipKB,
    notes: "Headless only. The table markup, styling and virtualization are yours to write, so they are not in this number.",
    bundlePhobiaUrl: TANSTACK_TABLE_INFO.bundlePhobiaUrl,
    pricingNote: "MIT / free",
  },
  {
    library: "Simple Table (React)",
    packageName: "@simple-table/react",
    sizeLabel: SIMPLE_TABLE_SIZES.react,
    sizeKB: SIMPLE_TABLE_SIZES.reactKB,
    notes: `Full grid UI. Version ${SIMPLE_TABLE_SIZES.version} includes react-dom/server (about 62 kB of this); the vanilla core alone is ${SIMPLE_TABLE_SIZES.core}. styles.css adds ${SIMPLE_TABLE_SIZES.css}.`,
    bundlePhobiaUrl: "https://www.npmjs.com/package/@simple-table/react",
    pricingNote: "Free (MIT). Support is $850/month",
  },
  {
    library: "Ant Design Table",
    packageName: ANT_DESIGN_TABLE_INFO.npmPackage,
    sizeLabel: ANT_DESIGN_TABLE_INFO.bundleSizeMinGzip,
    sizeKB: ANT_DESIGN_TABLE_INFO.bundleSizeMinGzipKB,
    notes: "Table component only, tree-shaken from antd",
    bundlePhobiaUrl: ANT_DESIGN_TABLE_INFO.bundlePhobiaUrl,
    pricingNote: "MIT / free",
  },
  {
    library: "Material React Table",
    packageName: MATERIAL_REACT_TABLE_INFO.npmPackage,
    sizeLabel: MATERIAL_REACT_TABLE_INFO.bundleSizeMinGzip,
    sizeKB: MATERIAL_REACT_TABLE_INFO.bundleSizeMinGzipKB,
    notes: "Includes the MUI and Emotion code it pulls in",
    bundlePhobiaUrl: MATERIAL_REACT_TABLE_INFO.bundlePhobiaUrl,
    pricingNote: "MIT / free",
  },
  {
    library: "AG Grid Community",
    packageName: `${AG_GRID_COMMUNITY_INFO.npmPackage} + ag-grid-react`,
    sizeLabel: AG_GRID_COMMUNITY_INFO.bundleSizeMinGzip,
    sizeKB: AG_GRID_COMMUNITY_INFO.bundleSizeMinGzipKB,
    notes: "AllCommunityModule registered (the default setup in AG Grid docs)",
    bundlePhobiaUrl: AG_GRID_COMMUNITY_INFO.bundlePhobiaUrl,
    pricingNote: "Free",
  },
  {
    library: "Handsontable",
    packageName: HANDSONTABLE_INFO.npmPackage,
    sizeLabel: HANDSONTABLE_INFO.bundleSizeMinGzip,
    sizeKB: HANDSONTABLE_INFO.bundleSizeMinGzipKB,
    notes: "All modules registered, with the React wrapper",
    bundlePhobiaUrl: HANDSONTABLE_INFO.bundlePhobiaUrl,
    pricingNote: "Commercial license for production",
  },
  {
    library: "AG Grid Enterprise",
    packageName: `${AG_GRID_ENTERPRISE_INFO.npmPackage} + ag-grid-react`,
    sizeLabel: AG_GRID_TOTAL_SIZE,
    sizeKB: AG_GRID_TOTAL_SIZE_KB,
    notes: "AllEnterpriseModule registered (includes community)",
    bundlePhobiaUrl: AG_GRID_ENTERPRISE_INFO.bundlePhobiaUrl,
    pricingNote: "From $999/developer, perpetual (Enterprise)",
  },
];

/** Simple Table per framework, same method (framework itself excluded). */
export const SIMPLE_TABLE_FRAMEWORK_SIZE_ROWS = [
  { framework: "Vanilla JS (simple-table-core)", size: SIMPLE_TABLE_SIZES.core },
  { framework: "React (@simple-table/react)", size: SIMPLE_TABLE_SIZES.react },
  { framework: "Vue (@simple-table/vue)", size: SIMPLE_TABLE_SIZES.vue },
  { framework: "Svelte (@simple-table/svelte)", size: SIMPLE_TABLE_SIZES.svelte },
  { framework: "Solid (@simple-table/solid)", size: SIMPLE_TABLE_SIZES.solid },
  { framework: "Angular (@simple-table/angular, Angular CLI)", size: SIMPLE_TABLE_SIZES.angular },
];

export const BENCHMARK_METHODOLOGY = {
  bundleSource: BUNDLE_SIZE_METHOD,
  scrollGuidance:
    "For large-row scrolling, use virtualization (row virtualization enabled) and measure frames in Chrome Performance while scrolling a fixed viewport. Reproduce with the 1M-rows blog demo and StackBlitz quick starts.",
  reproduceSteps: [
    "Clone https://github.com/petera2c/simple-table and follow scripts/bundle-size/README.md: it has the test entry files for every library and the build script.",
    "Run the build script. It bundles each entry with esbuild, gzips the output and prints the size; subtract the empty app for that framework.",
    "For scroll FPS: load a virtualized grid with N rows (10k / 100k / 1M), scroll for 5 seconds, record average FPS in Chrome Performance.",
    "Keep viewport height, row height, and column count constant across libraries.",
  ],
  lastReviewed: BUNDLE_SIZE_MEASURED_ON,
};
