import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTable,
  faCode,
  faRocket,
  faCheckCircle,
  faBalanceScale,
  faStar,
  faDollarSign,
  faLightbulb,
  faTrophy,
  faExclamationTriangle,
  faThumbsUp,
  faThumbsDown,
  faPalette,
} from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import { Metadata } from "next";
import { SEO_STRINGS } from "@/constants/strings/seo";
import BlogLayout from "@/components/BlogLayout";
import CallToActionCard from "@/components/CallToActionCard";
import {
  SIMPLE_TABLE_INFO,
  MATERIAL_REACT_TABLE_INFO,
  TANSTACK_TABLE_INFO,
  AG_GRID_COMMUNITY_INFO,
  HANDSONTABLE_INFO,
  ANT_DESIGN_TABLE_INFO,
  MUI_X_DATA_GRID_INFO,
  REACT_DATA_GRID_INFO,
  REACT_VIRTUALIZED_INFO,
} from "@/constants/packageInfo";

type ComparisonRow = {
  name: string;
  anchor?: string;
  version: string;
  license: string;
  licenseTone: "free" | "mixed" | "paid";
  approach: string;
  size: string;
  downloads: string;
  bestFor: string;
};

// Versions from the npm registry and weekly downloads from api.npmjs.org (Nov 26 to Dec 2, 2026),
// both read on December 3, 2026. Sizes come from packageInfo.ts (scripts/bundle-size).
const COMPARISON_ROWS: ComparisonRow[] = [
  {
    name: "TanStack Table",
    anchor: "tanstack-table",
    version: "9.3.1",
    license: "MIT",
    licenseTone: "free",
    approach: "Headless logic, you build the UI",
    size: TANSTACK_TABLE_INFO.bundleSizeMinGzip,
    downloads: "36.3M",
    bestFor: "Full control over markup and styling",
  },
  {
    name: "AG Grid",
    anchor: "ag-grid",
    version: "36.3.0",
    license: "MIT Community, paid Enterprise",
    licenseTone: "mixed",
    approach: "Full grid",
    size: AG_GRID_COMMUNITY_INFO.bundleSizeMinGzip,
    downloads: "4.7M",
    bestFor: "Pivoting, master/detail, server-side models",
  },
  {
    name: "MUI X Data Grid",
    version: "9.19.0",
    license: "MIT Community, paid Pro and Premium",
    licenseTone: "mixed",
    approach: "Full grid, Material UI",
    size: MUI_X_DATA_GRID_INFO.bundleSizeMinGzip,
    downloads: "4.5M",
    bestFor: "Apps already on Material UI",
  },
  {
    name: "Ant Design Table",
    version: "6.7.2 (antd)",
    license: "MIT",
    licenseTone: "free",
    approach: "Full table, Ant Design",
    size: ANT_DESIGN_TABLE_INFO.bundleSizeMinGzip,
    downloads: "5.2M (all of antd)",
    bestFor: "Apps already on Ant Design",
  },
  {
    name: "Simple Table",
    anchor: "simple-table",
    version: SIMPLE_TABLE_INFO.version ?? "4.3.4",
    license: "MIT, every feature free",
    licenseTone: "free",
    approach: "Full grid, no design system needed",
    size: SIMPLE_TABLE_INFO.bundleSizeMinGzip,
    downloads: "1.5K",
    bestFor: "Free grouping, pivot and editing without a UI kit",
  },
  {
    name: "Material React Table",
    anchor: "material-react-table",
    version: "3.2.1",
    license: "MIT",
    licenseTone: "free",
    approach: "TanStack Table v8 plus Material UI",
    size: MATERIAL_REACT_TABLE_INFO.bundleSizeMinGzip,
    downloads: "466K",
    bestFor: "Existing MRT projects (last release March 2025)",
  },
  {
    name: "react-data-grid",
    anchor: "react-data-grid",
    version: "7.0.0-beta.64",
    license: "MIT",
    licenseTone: "free",
    approach: "Spreadsheet-style grid",
    size: REACT_DATA_GRID_INFO.bundleSizeMinGzip,
    downloads: "763K",
    bestFor: "Light, keyboard-driven editable grids",
  },
  {
    name: "Handsontable",
    anchor: "handsontable",
    version: "19.0.0",
    license: "Custom license, paid for commercial use",
    licenseTone: "paid",
    approach: "Spreadsheet UI",
    size: HANDSONTABLE_INFO.bundleSizeMinGzip,
    downloads: "395K",
    bestFor: "Excel-like editing",
  },
  {
    name: "react-virtualized",
    anchor: "react-virtualized",
    version: REACT_VIRTUALIZED_INFO.version ?? "10.0.2",
    license: "MIT",
    licenseTone: "free",
    approach: "Virtualization primitives",
    size: `${REACT_VIRTUALIZED_INFO.bundleSizeMinGzip} (Table only)`,
    downloads: "2.3M",
    bestFor: "DIY virtualized lists and tables",
  },
];

const LICENSE_TONE_CLASS: Record<ComparisonRow["licenseTone"], string> = {
  free: "text-green-700 dark:text-green-400",
  mixed: "text-amber-700 dark:text-amber-400",
  paid: "text-red-700 dark:text-red-400",
};

export const metadata: Metadata = {
  title: SEO_STRINGS.blogPosts.bestReactTableLibraries2026.title,
  description: SEO_STRINGS.blogPosts.bestReactTableLibraries2026.description,
  keywords: SEO_STRINGS.blogPosts.bestReactTableLibraries2026.keywords,
  openGraph: {
    title: SEO_STRINGS.blogPosts.bestReactTableLibraries2026.title,
    description: SEO_STRINGS.blogPosts.bestReactTableLibraries2026.description,
    type: "article",
    images: [SEO_STRINGS.site.ogImage],
    siteName: SEO_STRINGS.site.name,
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_STRINGS.blogPosts.bestReactTableLibraries2026.title,
    description: SEO_STRINGS.blogPosts.bestReactTableLibraries2026.description,
    creator: SEO_STRINGS.site.creator,
    images: SEO_STRINGS.site.ogImage.url,
  },
  alternates: {
    canonical: "/blog/best-react-table-libraries-2026",
  },
};

export default function BestReactTableLibraries2026Page() {
  return (
    <BlogLayout>
      {/* Hero Section */}
      <section className="bg-linear-to-r from-blue-50 to-purple-50 dark:from-blue-900 dark:to-purple-900 rounded-xl p-4 md:p-8 mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-center text-gray-900 dark:text-gray-100">
          Best React Table Libraries in 2026
        </h1>

        <p className="text-lg max-w-3xl mx-auto text-center text-gray-700 dark:text-gray-300">
          The right React table library depends on how much UI you want built in and whether you
          can pay for a commercial tier. Quick picks first, then a side-by-side comparison with
          license, measured bundle size and npm downloads.
        </p>
        <p className="mt-3 text-sm text-center text-gray-600 dark:text-gray-400">
          Last updated December 3, 2026. Versions and downloads read from npm that day. We build
          Simple Table, so it is in this list; we have tried to show its trade-offs as plainly as
          the others.
        </p>
      </section>

      {/* Main Content */}
      <article className="space-y-8">
        {/* Quick picks */}
        <section id="quick-picks">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faTrophy} className="text-gold-500" />
              Quick picks: which React table library to use
            </h2>
            <ul className="space-y-3 text-gray-700 dark:text-gray-300">
              <li>
                <strong>You want to build the UI yourself:</strong>{" "}
                <Link href="#tanstack-table" className="text-blue-600 dark:text-blue-400 hover:underline">
                  TanStack Table
                </Link>
                . Headless, MIT, and the smallest option here at about{" "}
                {TANSTACK_TABLE_INFO.bundleSizeMinGzip.replace("~", "")} gzipped. You supply the
                markup, styles and virtualization.
              </li>
              <li>
                <strong>You need pivoting, master/detail or a server-side row model and have a
                budget:</strong>{" "}
                <Link href="#ag-grid" className="text-blue-600 dark:text-blue-400 hover:underline">
                  AG Grid
                </Link>
                . Community is MIT; the advanced features are in the paid Enterprise edition.
              </li>
              <li>
                <strong>Your app already uses Material UI:</strong> MUI X Data Grid. The Community
                package is MIT; multi-sorting, column pinning and row grouping sit in the paid Pro
                and Premium plans.
              </li>
              <li>
                <strong>Your app already uses Ant Design:</strong> Ant Design Table. MIT, with
                sorting, filters, pagination and virtual scrolling in the main{" "}
                <code>antd</code> package.
              </li>
              <li>
                <strong>You want a complete free grid with no design system:</strong>{" "}
                <Link href="#simple-table" className="text-blue-600 dark:text-blue-400 hover:underline">
                  Simple Table
                </Link>
                . MIT with every feature free, including row grouping and pivot, but it adds about{" "}
                {SIMPLE_TABLE_INFO.bundleSizeMinGzip.replace("~", "")} gzipped in React, more than
                most options here, and it is far newer than the others.
              </li>
              <li>
                <strong>You need Excel-like editing:</strong>{" "}
                <Link href="#handsontable" className="text-blue-600 dark:text-blue-400 hover:underline">
                  Handsontable
                </Link>
                . It needs a paid license for commercial use.
              </li>
              <li>
                <strong>You want a small, keyboard-driven editable grid:</strong>{" "}
                <Link href="#react-data-grid" className="text-blue-600 dark:text-blue-400 hover:underline">
                  react-data-grid
                </Link>
                . MIT and about {REACT_DATA_GRID_INFO.bundleSizeMinGzip.replace("~", "")}, but its
                latest npm release is still a 7.0.0 beta.
              </li>
            </ul>
            <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
              Looking for{" "}
              <Link
                href="/blog/ag-grid-alternatives-free-react-data-grids"
                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
              >
                AG Grid alternatives
              </Link>
              , or only MIT picks? See the{" "}
              <Link
                href="/blog/best-free-react-data-grid-2026"
                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
              >
                best free and open-source React data grids
              </Link>
              . Torn between the two biggest names? Read{" "}
              <Link
                href="/blog/tanstack-table-vs-ag-grid-comparison"
                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
              >
                AG Grid vs TanStack Table
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Comparison table */}
        <section id="comparison-table">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faBalanceScale} className="text-purple-500" />
              React table library comparison (December 2026)
            </h2>
            <p className="mb-4 text-gray-700 dark:text-gray-300 text-sm">
              Bundle size is the gzipped JavaScript a library added to a React test app, with React
              itself not counted and CSS left out. Headless and DIY options are small because you
              write the UI yourself, so compare size only between libraries that ship a similar
              amount of UI. Downloads are npm downloads for the last full week (November 26 to
              December 2, 2026).
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-gray-300 dark:border-gray-600">
                    {["Library", "Latest version", "License", "Approach", "Bundle (gzip)", "npm downloads / week", "Best for"].map((h) => (
                      <th key={h} className="text-left p-3 font-semibold text-gray-900 dark:text-gray-100">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.name} className="border-b border-gray-200 dark:border-gray-700">
                      <td className="p-3 font-medium text-gray-900 dark:text-gray-100">
                        {row.anchor ? (
                          <Link href={`#${row.anchor}`} className="text-blue-600 dark:text-blue-400 hover:underline">
                            {row.name}
                          </Link>
                        ) : (
                          row.name
                        )}
                      </td>
                      <td className="p-3 text-gray-700 dark:text-gray-300">{row.version}</td>
                      <td className={`p-3 ${LICENSE_TONE_CLASS[row.licenseTone]}`}>{row.license}</td>
                      <td className="p-3 text-gray-700 dark:text-gray-300">{row.approach}</td>
                      <td className="p-3 text-gray-700 dark:text-gray-300">{row.size}</td>
                      <td className="p-3 text-gray-700 dark:text-gray-300">{row.downloads}</td>
                      <td className="p-3 text-gray-700 dark:text-gray-300">{row.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-gray-600 dark:text-gray-400">
              AG Grid size is Community with all community modules registered; Handsontable is
              measured with all modules registered; MUI X is the Community Data Grid including the
              Material UI code it pulls in; Material React Table includes MUI and Emotion. Ant
              Design downloads count the whole <code>antd</code> package, not just the table.
              Handsontable&apos;s npm license field points to its own license file.
            </p>
          </div>
        </section>

        {/* How we compared */}
        <section id="how-we-compared">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
              How we compared these libraries
            </h2>
            <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300 list-disc pl-5">
              <li>
                <strong>Versions and licenses:</strong> read from the npm registry on December 3,
                2026, plus each vendor&apos;s licensing page for paid tiers.
              </li>
              <li>
                <strong>Bundle size:</strong> measured by us with esbuild in December 2026. The
                scripts are in the{" "}
                <a
                  href="https://github.com/petera2c/simple-table/tree/main/scripts/bundle-size"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Simple Table repository
                </a>{" "}
                so you can rerun them.
              </li>
              <li>
                <strong>Downloads:</strong> npm download counts are a rough popularity signal, and
                automated installs inflate some of them.
              </li>
              <li>
                <strong>Fit:</strong> the question that matters most is how much UI you want to
                write yourself versus configure with props. Validate with a spike against your row
                count and column complexity before committing.
              </li>
            </ul>
          </div>
        </section>

        {/* Headless vs Batteries-Included Section */}
        <section id="headless-vs-batteries">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faLightbulb} className="text-amber-500" />
              Headless vs Batteries-Included: When Each Wins
            </h2>

            <div className="prose prose-gray dark:prose-invert max-w-none">
              <p className="mb-4 text-gray-700 dark:text-gray-300">
                The biggest split in React table libraries is between <strong>headless</strong> solutions like TanStack Table and <strong>batteries-included</strong> grids like Simple Table, AG Grid, and MUI X Data Grid. Each approach solves different problems.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="border border-blue-200 dark:border-blue-700 rounded-lg p-6 bg-blue-50 dark:bg-blue-900/20">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                    <FontAwesomeIcon icon={faCode} className="text-blue-500" />
                    Headless (TanStack Table)
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 mb-4 text-sm">
                    You own the UI. TanStack gives you sorting, filtering, and pagination logic via hooks. You build every pixel: the table element, headers, rows, cells, pagination UI, everything.
                  </p>
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Pick TanStack when:</h4>
                  <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <li className="flex items-start gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-blue-500 mt-1 shrink-0" />
                      <span>Your design is completely custom and you need pixel control.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-blue-500 mt-1 shrink-0" />
                      <span>You are OK spending time building table UI from scratch.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-blue-500 mt-1 shrink-0" />
                      <span>You want a tiny bundle: a sort and pagination setup added about 14 kB gzipped in our test build.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-blue-500 mt-1 shrink-0" />
                      <span>You prefer learning hook APIs over configuring props.</span>
                    </li>
                  </ul>
                </div>

                <div className="border border-green-200 dark:border-green-700 rounded-lg p-6 bg-green-50 dark:bg-green-900/20">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                    <FontAwesomeIcon icon={faTable} className="text-green-500" />
                    Batteries-Included (Simple Table, AG Grid, MUI X)
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 mb-4 text-sm">
                    The UI ships with the library. You configure columns via props and get a working data grid: headers, body, pagination, filters, the works. Customize via props and CSS.
                  </p>
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Pick batteries-included when:</h4>
                  <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <li className="flex items-start gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-green-500 mt-1 shrink-0" />
                      <span>You want a working grid in minutes, not hours.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-green-500 mt-1 shrink-0" />
                      <span>You need features like pinning, grouping, editing out of the box.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-green-500 mt-1 shrink-0" />
                      <span>Your design can work with configurable table UI (most dashboards).</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-green-500 mt-1 shrink-0" />
                      <span>You prefer props and CSS over building table markup.</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-400 dark:border-amber-700 p-4 rounded-lg mb-6">
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">The honest trade</h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  TanStack Table is unbeatable for custom UIs where every interaction must match your brand. But you will spend real time building the UI layer. Batteries-included grids ship faster but constrain your design to what CSS and props can customize. For most dashboards, internal tools, and CRUD apps, the speed win of a shipped UI beats pixel control. For unique marketing sites or fintech dashboards with strict brand requirements, TanStack wins.
                </p>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  Code comparison: Same table, different approach
                </h3>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                  Here is a sortable table with pagination. TanStack requires you to build the UI; Simple Table ships it.
                </p>
                
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2 text-sm">Simple Table (batteries-included):</h4>
                <div className="bg-gray-900 rounded-lg p-4 mb-4 overflow-x-auto">
                  <pre className="text-sm text-gray-100">
                    <code>{`import { SimpleTable, type ReactColumnDef } from "@simple-table/react";
import "@simple-table/react/styles.css";

function ProductTable() {
  const columns: ReactColumnDef[] = [
    { accessor: "name", label: "Product", width: "1fr", sortable: true },
    { accessor: "price", label: "Price", width: 100, type: "number", sortable: true },
    { accessor: "stock", label: "Stock", width: 100, type: "number", sortable: true }
  ];

  const rows = [
    { id: 1, name: "Laptop", price: 999, stock: 15 },
    { id: 2, name: "Mouse", price: 29, stock: 150 },
    { id: 3, name: "Keyboard", price: 79, stock: 85 }
  ];

  return (
    <SimpleTable
      columns={columns}
      rows={rows}
      enablePagination
      rowsPerPage={10}
      columnResizing
      height={400}
    />
  );
}`}</code>
                  </pre>
                </div>

                <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2 text-sm">TanStack Table (headless):</h4>
                <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                  <pre className="text-sm text-gray-100">
                    <code>{`import {
  useTable, tableFeatures, rowSortingFeature, rowPaginationFeature,
  createSortedRowModel, createPaginatedRowModel, sortFn_alphanumeric,
  createColumnHelper, flexRender,
} from "@tanstack/react-table";

type Product = { id: number; name: string; price: number; stock: number };

const features = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric },
});

const columnHelper = createColumnHelper<typeof features, Product>();
const columns = columnHelper.columns([
  columnHelper.accessor("name", { header: "Product" }),
  columnHelper.accessor("price", { header: "Price" }),
  columnHelper.accessor("stock", { header: "Stock" }),
]);

const data: Product[] = [
  { id: 1, name: "Laptop", price: 999, stock: 15 },
  { id: 2, name: "Mouse", price: 29, stock: 150 },
  { id: 3, name: "Keyboard", price: 79, stock: 85 },
];

function ProductTable() {
  const table = useTable({
    features,
    columns,
    data,
    initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
  });

  return (
    <div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id} onClick={header.column.getToggleSortingHandler()}
                    style={{ border: "1px solid #ddd", padding: "8px", cursor: "pointer" }}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                  {{ asc: " ↑", desc: " ↓" }[header.column.getIsSorted() as string] ?? null}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getAllCells().map((cell) => (
                <td key={cell.id} style={{ border: "1px solid #ddd", padding: "8px" }}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: "16px", display: "flex", gap: "8px", alignItems: "center" }}>
        <button onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
          Previous
        </button>
        <span>Page {table.state.pagination.pageIndex + 1} of {table.getPageCount()}</span>
        <button onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
          Next
        </button>
      </div>
    </div>
  );
}`}</code>
                  </pre>
                </div>

                <p className="text-sm text-gray-700 dark:text-gray-300 mt-4">
                  Both work. TanStack gives you full UI control; Simple Table ships the UI so you skip the scaffolding. For custom designs, TanStack. For speed, batteries-included.
                </p>
              </div>

              <p className="text-gray-700 dark:text-gray-300">
                <strong>Bottom line:</strong> If you are building a data-heavy dashboard, admin tool, or CRUD interface and do not have strict custom UI requirements, a batteries-included grid (Simple Table, AG Grid Community, MUI X Data Grid) will ship faster. If you are building a fintech cockpit with pixel-perfect brand requirements or need unusual table interactions, TanStack Table gives you the control. Most React apps land in the first bucket.
              </p>
            </div>
          </div>
        </section>

        <aside className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <p className="text-gray-700 dark:text-gray-300">
            <strong>Only want free options?</strong> Our{" "}
            <Link
              href="/blog/best-free-react-data-grid-2026"
              className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
            >
              best free React data grids of 2026
            </Link>{" "}
            guide compares MIT licensed grids only, and shows exactly where AG Grid Community and MUI
            X stop being free.
          </p>
        </aside>

        {/* Simple Table Section */}
        <section id="simple-table">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faTrophy} className="text-gold-500" />
              Simple Table
            </h2>

            <p className="mb-6 text-gray-700 dark:text-gray-300">
              Simple Table is a compact, UI-included grid ({SIMPLE_TABLE_INFO.bundleSizeMinGzip})
              aimed at dashboards and admin CRUD. You configure columns with props instead of
              building a headless UI layer. Free for everyone under the MIT license;
              optional Pro support if you want it.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-green-700 dark:text-green-400">
                  <FontAwesomeIcon icon={faThumbsUp} />
                  Standouts
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Built-in UI:</strong> Sorting, filtering, pinning, grouping, and cell
                      editing without scaffolding your own table chrome.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Row virtualization:</strong> Built in for large datasets—benchmark
                      against your row height and column count.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Themeable:</strong> Ships themes and CSS you can override; works with
                      common styling stacks.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>TypeScript + CSV export:</strong> Strong typing and exportToCSV via
                      the table API.
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-red-700 dark:text-red-400">
                  <FontAwesomeIcon icon={faThumbsDown} />
                  Watch Outs
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>
                      Not Excel-parity: CSV export is included; full spreadsheet workflows may still
                      favor Handsontable or AG Grid Enterprise.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>
                      Smaller ecosystem than TanStack or AG Grid—fewer third-party recipes.
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-linear-to-r from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2 mb-2">
                <FontAwesomeIcon icon={faRocket} className="text-blue-500" />
                <span className="font-medium text-blue-800 dark:text-blue-200">Prime For</span>
              </div>
              <p className="text-blue-700 dark:text-blue-300">
                Teams that want a complete UI quickly—admin tools, dashboards, and most CRUD grids
                that do not need AG Grid Enterprise pivots or Excel export.
              </p>
            </div>

            {/* CTA Banner */}
            <CallToActionCard
              location="blog_best_libs_mid_install"
              title="Build responsive tables without the license tax"
              description="Install from the docs, or copy a paste-ready AI prompt for your stack."
              primaryButton={{
                text: "Try it free →",
                href: "/docs/installation",
              }}
              secondaryButton={{
                text: "Copy AI prompt",
                action: "copyPrompt",
              }}
            />
          </div>
        </section>

        {/* TanStack Table Section */}
        <section id="tanstack-table">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faCode} className="text-blue-500" />
              TanStack Table
            </h2>

            <p className="mb-6 text-gray-700 dark:text-gray-300">
              TanStack Table is headless: it owns sorting, filtering, and pagination logic, and you
              build the UI. Ideal when every pixel and interaction must be custom.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-green-700 dark:text-green-400">
                  <FontAwesomeIcon icon={faThumbsUp} />
                  Standouts
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Hook-driven state:</strong> Sorting, grouping, and expansions feel
                      native to React.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Framework flex:</strong> Vue/Svelte ports mean it's future-proof
                      across your stack.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Plugin playground:</strong> Stack on virtualization or expansions like
                      Lego.
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-red-700 dark:text-red-400">
                  <FontAwesomeIcon icon={faThumbsDown} />
                  Watch Outs
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>
                      Styling from scratch? That's on you—great for purists, grind for deadlines.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>Hooks can tangle newbies; docs help, but examples shine brighter.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <FontAwesomeIcon icon={faLightbulb} className="text-blue-500" />
                <span className="font-medium text-blue-800 dark:text-blue-200">Prime For</span>
              </div>
              <p className="text-blue-700 dark:text-blue-300">
                Custom UIs where every pixel counts, like fintech cockpits.
              </p>
            </div>
          </div>
        </section>

        {/* AG Grid Section */}
        <section id="ag-grid">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faDollarSign} className="text-green-500" />
              AG Grid
            </h2>

            <p className="mb-6 text-gray-700 dark:text-gray-300">
              AG Grid is the enterprise-heavy option: Community is free MIT for core features;
              Enterprise (paid per developer, perpetual + 1 year of updates; price shown when you
              configure a licence on ag-grid.com) unlocks grouping, pivots, Excel export, and
              charts. See our{" "}
              <Link
                href="/blog/ag-grid-pricing-license-breakdown-2026"
                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
              >
                AG Grid license breakdown
              </Link>
              . Powerful, but larger and more complex to configure.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-green-700 dark:text-green-400">
                  <FontAwesomeIcon icon={faThumbsUp} />
                  Standouts
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Row model mastery:</strong> Server-side ops for infinite datasets, no
                      sweat.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Edit empire:</strong> Inline editing, drag-fills, and validations
                      rival spreadsheets.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Viz variety:</strong> Inline charts, heatmaps, and pivots in one grid.
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-red-700 dark:text-red-400">
                  <FontAwesomeIcon icon={faThumbsDown} />
                  Watch Outs
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>Footprint's hefty; trim modules or risk bundle bloat.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>Steeper setup than lighter grids—powerful, but more to configure.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <FontAwesomeIcon icon={faDollarSign} className="text-green-500" />
                <span className="font-medium text-green-800 dark:text-green-200">Prime For</span>
              </div>
              <p className="text-green-700 dark:text-green-300">
                BI suites or compliance-heavy ops where depth trumps simplicity.
              </p>
            </div>
          </div>
        </section>

        {/* Handsontable Section */}
        <section id="handsontable">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faTable} className="text-orange-500" />
              Handsontable
            </h2>

            <p className="mb-6 text-gray-700 dark:text-gray-300">
              Handsontable channels that addictive spreadsheet vibe, wrapping Excel smarts in React
              hooks. It's for apps where users live in the grid, tweaking cells like pros.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-green-700 dark:text-green-400">
                  <FontAwesomeIcon icon={faThumbsUp} />
                  Standouts
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Formula firepower:</strong> SUM, IFs, and customs compute on the fly.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Touch-tuned:</strong> Mobile drags and drops feel fluid.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Sync savvy:</strong> Hooks for real-time collab or API pulses.
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-red-700 dark:text-red-400">
                  <FontAwesomeIcon icon={faThumbsDown} />
                  Watch Outs
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>Size creeps up with plugins; audit for lean builds.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>Non-edit views lag behind—it's edit-first, display-second.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <FontAwesomeIcon icon={faTable} className="text-orange-500" />
                <span className="font-medium text-orange-800 dark:text-orange-200">Prime For</span>
              </div>
              <p className="text-orange-700 dark:text-orange-300">
                Inventory trackers or collab tools craving that Sheets familiarity.
              </p>
            </div>
          </div>
        </section>

        {/* Material React Table Section */}
        <section id="material-react-table">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faPalette} className="text-indigo-500" />
              Material React Table
            </h2>

            <p className="mb-6 text-gray-700 dark:text-gray-300">
              Material React Table (MRT) combines TanStack Table's power with Material-UI's polish,
              a best-of-both-worlds solution for Material Design projects needing advanced data
              grid features. Note that MRT 3.2.1 still depends on TanStack Table v8 (8.20.6), not
              the v9 release from August 2026.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-green-700 dark:text-green-400">
                  <FontAwesomeIcon icon={faThumbsUp} />
                  Standouts
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Themed harmony:</strong> Material-UI styling out of the box with MUI's
                      ripple effects and densities.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Filter finesse:</strong> Built on TanStack Table, so you get powerful
                      filtering with column-specific modes.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>TanStack foundation:</strong> Leverages TanStack Table's headless
                      capabilities with pre-built MUI components.
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-red-700 dark:text-red-400">
                  <FontAwesomeIcon icon={faThumbsDown} />
                  Watch Outs
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>
                      Requires Material-UI as a dependency; adds weight if you're not already using
                      MUI.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>
                      Larger bundle than TanStack Table alone due to MUI components (
                      {MATERIAL_REACT_TABLE_INFO.bundleSizeMinGzip} vs{" "}
                      {TANSTACK_TABLE_INFO.bundleSizeMinGzip}).
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <FontAwesomeIcon icon={faPalette} className="text-indigo-500" />
                <span className="font-medium text-indigo-800 dark:text-indigo-200">Prime For</span>
              </div>
              <p className="text-indigo-700 dark:text-indigo-300">
                Projects already using Material-UI that need advanced data grid features with
                consistent Material Design styling.
              </p>
            </div>
          </div>
        </section>

        {/* React Data Grid Section */}
        <section id="react-data-grid">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faRocket} className="text-purple-500" />
              react-data-grid
            </h2>

            <p className="mb-6 text-gray-700 dark:text-gray-300">
              This one's a performance purist, virtualizing vast troves with spreadsheet flair. It's
              for when data depth demands respect, minus the drama.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-green-700 dark:text-green-400">
                  <FontAwesomeIcon icon={faThumbsUp} />
                  Standouts
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Virtualization:</strong> Built for large row counts—benchmark on your
                      data shape.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Edit elegance:</strong> Inline tweaks with formatters galore.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Group glue:</strong> Aggregates and nests for layered insights.
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-red-700 dark:text-red-400">
                  <FontAwesomeIcon icon={faThumbsDown} />
                  Watch Outs
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>Pageless by default—pair with a sidekick.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>Polish is player-dependent; defaults are functional, not flashy.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <FontAwesomeIcon icon={faRocket} className="text-purple-500" />
                <span className="font-medium text-purple-800 dark:text-purple-200">Prime For</span>
              </div>
              <p className="text-purple-700 dark:text-purple-300">
                Analytics engines crunching complex queries.
              </p>
            </div>
          </div>
        </section>

        {/* React Virtualized Section */}
        <section id="react-virtualized">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faRocket} className="text-cyan-500" />
              react-virtualized
            </h2>

            <p className="mb-6 text-gray-700 dark:text-gray-300">
              Virtualization virtuoso—renders the viewport, ghosts the rest. It's the minimalist's
              mate for scroll-happy lists masquerading as tables.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-green-700 dark:text-green-400">
                  <FontAwesomeIcon icon={faThumbsUp} />
                  Standouts
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong><Link href="/blog/react-table-infinite-scroll" className="text-blue-600 dark:text-blue-400 hover:underline">Infinite scroll</Link>:</strong> Efficient windowing for long feeds.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Size shifter:</strong> Dynamic heights keep it tidy.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Grid/list duality:</strong> One lib, endless layouts.
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="mb-3 flex items-center gap-2 text-lg font-semibold text-red-700 dark:text-red-400">
                  <FontAwesomeIcon icon={faThumbsDown} />
                  Watch Outs
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>Features? Bring your own—it's bones, not brains.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>Curve's conceptual; virtualization vets thrive.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-cyan-50 dark:bg-cyan-900/20 border border-cyan-200 dark:border-cyan-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <FontAwesomeIcon icon={faRocket} className="text-cyan-500" />
                <span className="font-medium text-cyan-800 dark:text-cyan-200">Prime For</span>
              </div>
              <p className="text-cyan-700 dark:text-cyan-300">
                Feed-like tables in e-comm or social apps.
              </p>
            </div>
          </div>
        </section>

        {/* Quick Hits Section */}
        <section id="quick-hits">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faStar} className="text-purple-500" />
              Quick Hits: More Gems in the Wild
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-900">
                <h4 className="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  RSuite Table
                </h4>
                <p className="mb-3 text-gray-700 dark:text-gray-300 text-sm">
                  Tree-shaking hierarchies with RTL nods—global apps' secret weapon.
                </p>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-900">
                <h4 className="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  React-Bootstrap-Table
                </h4>
                <p className="mb-3 text-gray-700 dark:text-gray-300 text-sm">
                  Bootstrap buddies get CRUD basics, no frills.
                </p>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-900">
                <h4 className="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  DevExtreme Grid
                </h4>
                <p className="mb-3 text-gray-700 dark:text-gray-300 text-sm">
                  Redux-ready with tree modes; commercial pricing (not free for all use cases).
                </p>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-900">
                <h4 className="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  KendoReact Grid
                </h4>
                <p className="mb-3 text-gray-700 dark:text-gray-300 text-sm">
                  WCAG warrior with locked cols—compliance calls it home.
                </p>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-900">
                <h4 className="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  React-Datasheet
                </h4>
                <p className="mb-3 text-gray-700 dark:text-gray-300 text-sm">
                  Cut-copy-paste paradise for mini-Excels.
                </p>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-900">
                <h4 className="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Griddle
                </h4>
                <p className="mb-3 text-gray-700 dark:text-gray-300 text-sm">
                  Plugin playground for quirky grids (RIP maintenance, but vibes eternal).
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Wrapping Up Section */}
        <section id="wrapping-up">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm mb-8">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faTrophy} className="text-gold-500" />
              Wrapping up
            </h2>

            <div className="prose prose-gray dark:prose-invert max-w-none">
              <p className="mb-4 text-gray-700 dark:text-gray-300">
                Pick by constraint. Absolute UI control: TanStack Table. Already on Material UI or
                Ant Design: MUI X Data Grid or Ant Design Table. Enterprise pivots and Excel export
                with a budget: AG Grid Enterprise. Excel-like editing: Handsontable. A complete
                MIT grid with no design system and every feature free: Simple Table, accepting a
                larger bundle and a much smaller community. Validate with a spike against your row
                count and column complexity before committing.
              </p>
            </div>
          </div>
        </section>
      </article>

      {/* Call to Action */}
      <CallToActionCard
        location="blog_best_react_table_libraries"
        title="Ready to try the best React table library for your project?"
        description="Simple Table combines enterprise power with the simplicity developers love. Go to the docs, or copy a paste-ready AI prompt for your stack."
        primaryButton={{
          text: "Go to docs",
          href: "/docs/installation",
        }}
        secondaryButton={{
          text: "Copy AI prompt",
          action: "copyPrompt",
        }}
      />
    </BlogLayout>
  );
}
