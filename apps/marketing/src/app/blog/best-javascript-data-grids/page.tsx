import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTrophy,
  faBalanceScale,
  faCode,
  faLightbulb,
  faListCheck,
} from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import type { Metadata } from "next";
import { SEO_STRINGS } from "@/constants/strings/seo";
import BlogLayout from "@/components/BlogLayout";
import CallToActionCard from "@/components/CallToActionCard";
import CodeBlock from "@/components/CodeBlock";
import InstallCommandBox from "@/components/InstallCommandBox";
import { bestJavascriptDataGridsPost } from "@/constants/blogPosts";
import { getStackBlitzUrl } from "@/utils/getStackBlitzUrl";
import { getNpmPackageUrl } from "@/constants/frameworkIntegrationHub";

const TITLE = bestJavascriptDataGridsPost.title;
const DESCRIPTION = bestJavascriptDataGridsPost.description;
const CANONICAL = `/blog/${bestJavascriptDataGridsPost.slug}`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords:
    "javascript data grid, best javascript data grid, javascript grid library, javascript grids, vanilla js data grid, typescript data grid, ag grid alternative, tabulator, handsontable, tanstack table, grid.js, revogrid, slickgrid",
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "article",
    images: [SEO_STRINGS.site.ogImage],
    siteName: SEO_STRINGS.site.name,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    creator: SEO_STRINGS.site.creator,
    images: SEO_STRINGS.site.ogImage.url,
  },
  alternates: { canonical: CANONICAL },
};

type ComparisonRow = {
  name: string;
  anchor: string;
  pkg: string;
  version: string;
  license: string;
  licenseTone: "free" | "mixed" | "paid";
  approach: string;
  size: string;
  downloads: string;
};

// Versions and release dates from registry.npmjs.org, weekly downloads from api.npmjs.org
// for December 7 to 13, 2026, all read on December 14, 2026. Sizes measured the same day with
// scripts/bundle-size (esbuild, minified, gzipped, empty app subtracted, CSS excluded) using the
// vanilla entries: st-core, aggrid-vanilla, tabulator, gridjs, hot-vanilla. TanStack figure is
// the headless sort, filter and pagination build from packageInfo.ts.
const COMPARISON_ROWS: ComparisonRow[] = [
  {
    name: "AG Grid",
    anchor: "ag-grid",
    pkg: "ag-grid-community",
    version: "37.0.0",
    license: "MIT Community, paid Enterprise",
    licenseTone: "mixed",
    approach: "Full grid UI",
    size: "~377 kB (all Community modules)",
    downloads: "5.5M",
  },
  {
    name: "TanStack Table",
    anchor: "tanstack-table",
    pkg: "@tanstack/table-core",
    version: "9.3.1",
    license: "MIT",
    licenseTone: "free",
    approach: "Headless logic, you render the UI",
    size: "~15 kB (no UI, no virtualization)",
    downloads: "43.6M",
  },
  {
    name: "Handsontable",
    anchor: "handsontable",
    pkg: "handsontable",
    version: "19.0.0",
    license: "Commercial (free for non-commercial use)",
    licenseTone: "paid",
    approach: "Spreadsheet-style grid",
    size: "~730 kB (all modules)",
    downloads: "397K",
  },
  {
    name: "Tabulator",
    anchor: "tabulator",
    pkg: "tabulator-tables",
    version: "6.7.1",
    license: "MIT",
    licenseTone: "free",
    approach: "Full grid UI",
    size: "~106 kB (TabulatorFull)",
    downloads: "258K",
  },
  {
    name: "RevoGrid",
    anchor: "revogrid",
    pkg: "@revolist/revogrid",
    version: "4.34.0",
    license: "MIT core, paid Pro",
    licenseTone: "mixed",
    approach: "Web component grid",
    size: "Not measured (lazy-loaded web component)",
    downloads: "104K",
  },
  {
    name: "Grid.js",
    anchor: "gridjs",
    pkg: "gridjs",
    version: "6.2.0 (March 2024)",
    license: "MIT",
    licenseTone: "free",
    approach: "Lightweight table UI",
    size: "~17 kB",
    downloads: "66K",
  },
  {
    name: "SlickGrid",
    anchor: "slickgrid",
    pkg: "slickgrid",
    version: "6.1.0",
    license: "MIT",
    licenseTone: "free",
    approach: "Full grid UI, virtual rendering",
    size: "Not measured",
    downloads: "19K",
  },
  {
    name: "Simple Table",
    anchor: "simple-table",
    pkg: "simple-table-core",
    version: "4.3.4",
    license: "MIT, every feature free",
    licenseTone: "free",
    approach: "Full grid UI, framework adapters",
    size: "~114 kB",
    downloads: "4.2K",
  },
];

const LICENSE_TONE_CLASS: Record<ComparisonRow["licenseTone"], string> = {
  free: "text-green-700 dark:text-green-400",
  mixed: "text-amber-700 dark:text-amber-400",
  paid: "text-red-700 dark:text-red-400",
};

type LibrarySection = {
  anchor: string;
  name: string;
  summary: string;
  pickIf: string[];
  watchOut: string[];
  link?: { href: string; label: string };
};

const LIBRARIES: LibrarySection[] = [
  {
    anchor: "ag-grid",
    name: "AG Grid",
    summary:
      "The most widely used full-featured JavaScript data grid and the usual benchmark. The MIT Community edition covers sorting, filtering, cell editing, pagination, row virtualization and CSV export. Row grouping, pivoting, aggregation, Excel export, the server-side row model and master/detail sit in the paid Enterprise edition.",
    pickIf: [
      "Your users live in the grid all day and need pivoting, Excel export or server-side row grouping.",
      "You have budget for Enterprise licenses and want commercial support behind the grid.",
      "You want the largest ecosystem of examples, answers and integrations.",
    ],
    watchOut: [
      "It was the second heaviest grid we measured: about 377 kB gzipped with all Community modules registered.",
      "Enterprise is licensed per developer. Check which features you need before you build on them.",
      "The configuration surface is large, so heavily customized grids take real effort to maintain.",
    ],
    link: { href: "/blog/ag-grid-pricing-license-breakdown-2026", label: "AG Grid pricing and license breakdown" },
  },
  {
    anchor: "tanstack-table",
    name: "TanStack Table",
    summary:
      "A headless table engine. It gives you row models for sorting, filtering, grouping and pagination, and you render every element yourself. Adapters exist for React, Vue, Solid, Svelte, Angular and Lit, and table-core works in plain TypeScript.",
    pickIf: [
      "Your design system is strict and you want full control over markup and styling.",
      "You are comfortable building headers, cells, pagination controls and keyboard behavior yourself.",
      "Bundle size matters most: the headless logic is about 15 kB gzipped.",
    ],
    watchOut: [
      "There is no UI. Virtualization (TanStack Virtual), editing, pinning UI and export are yours to build or add.",
      "The real cost is engineering time, not kilobytes. Estimate the screens you need before choosing it.",
    ],
    link: { href: "/blog/tanstack-table-vs-ag-grid-comparison", label: "TanStack Table vs AG Grid" },
  },
  {
    anchor: "handsontable",
    name: "Handsontable",
    summary:
      "A spreadsheet component for the browser: range selection, copy and paste from Excel, fill handle, formulas and dense cell editing. It is the strongest choice when users expect a worksheet rather than a data table.",
    pickIf: [
      "Users paste ranges from Excel, drag-fill cells and edit dense datasets.",
      "Spreadsheet behavior is the product, as in planning, forecasting or data entry tools.",
    ],
    watchOut: [
      "It is not open source for commercial use. Production use in a commercial product needs a paid license.",
      "It was the heaviest grid we measured: about 730 kB gzipped with all modules registered.",
      "A spreadsheet UI is often the wrong fit for read-heavy dashboards and CRUD screens.",
    ],
    link: { href: "/blog/simple-table-vs-handsontable-vanilla", label: "Simple Table vs Handsontable" },
  },
  {
    anchor: "tabulator",
    name: "Tabulator",
    summary:
      "A mature, MIT-licensed vanilla JavaScript grid with a long feature list: virtual DOM rendering, sorting, header filters, editing with validation, row grouping, frozen columns, and downloads to CSV, XLSX and PDF (the last two through optional SheetJS and jsPDF dependencies).",
    pickIf: [
      "You want a free, framework-independent grid with a broad feature set and years of production use.",
      "You need XLSX or PDF export without paying for a license.",
    ],
    watchOut: [
      "The full build is about 106 kB gzipped, similar to Simple Table, so it is not a lightweight option.",
      "Framework wrappers are community maintained, and the styling system is its own.",
    ],
    link: { href: "/comparisons/simple-table-vs-tabulator-vanilla", label: "Simple Table vs Tabulator" },
  },
  {
    anchor: "revogrid",
    name: "RevoGrid",
    summary:
      "A grid built as a web component, so the same element works in any framework or none. It virtualizes rows and columns, supports editing, range selection, pinned rows and columns, and grouping. A paid Pro version adds more advanced features.",
    pickIf: [
      "You need very large datasets in both directions and want one component across several frameworks.",
      "Your app already uses web components.",
    ],
    watchOut: [
      "Check which features are in the MIT core and which need Pro before you commit.",
      "Styling a web component through shadow DOM boundaries takes some getting used to.",
    ],
  },
  {
    anchor: "gridjs",
    name: "Grid.js",
    summary:
      "A small, MIT-licensed table library with sorting, search, pagination and server-side data loading. At about 17 kB gzipped it is the lightest full UI option here.",
    pickIf: [
      "You need a nice-looking, searchable table for hundreds or a few thousand rows.",
      "Bundle size matters more than advanced features.",
    ],
    watchOut: [
      "There is no built-in virtualization, inline editing, column pinning or grouping.",
      "The latest release on npm is from March 2024, so check activity before you rely on it long term.",
    ],
  },
  {
    anchor: "slickgrid",
    name: "SlickGrid and SlickGrid-Universal",
    summary:
      "One of the original high-performance virtual grids. The 6pac/SlickGrid fork (npm slickgrid) is actively maintained, and SlickGrid-Universal builds a modern TypeScript layer on top of it that powers Angular-Slickgrid, Aurelia-Slickgrid and Slickgrid-React.",
    pickIf: [
      "You already know SlickGrid, or you need a proven virtual grid with a plugin ecosystem.",
      "You want one grid family across Angular, Aurelia, React and vanilla through SlickGrid-Universal.",
    ],
    watchOut: [
      "Several forks and wrappers exist. Pick the maintained one and read its own docs, not old SlickGrid posts.",
    ],
  },
  {
    anchor: "simple-table",
    name: "Simple Table",
    summary:
      "Our library, so weigh this section accordingly. simple-table-core is a framework-agnostic grid with official adapters for React, Vue, Angular, Svelte and Solid. Sorting, filtering, inline editing, row grouping with aggregation, pivot, column pinning, resizing and reordering, row virtualization, CSV export, themes and custom renderers are all MIT licensed with no paid tier.",
    pickIf: [
      "You want grouping, pivot and editing for free, with no license key or feature gating.",
      "Your team uses more than one framework, or might switch, and wants the same grid and column definitions everywhere.",
      "You want a full UI out of the box rather than a headless engine.",
    ],
    watchOut: [
      "It is much younger and smaller than AG Grid or Tabulator: about 4.2K weekly downloads on npm versus millions.",
      "At about 114 kB gzipped (plus about 9 kB of CSS) it is a full grid, not a lightweight one. Grid.js and TanStack are far smaller.",
      "There is no Excel or PDF export built in, only CSV. Spreadsheet features like formulas are out of scope.",
    ],
    link: { href: "/frameworks/vanilla", label: "Simple Table for vanilla JavaScript and TypeScript" },
  },
];

const EXAMPLE_CODE = `import { SimpleTableVanilla, type ColumnDef } from "simple-table-core";
import "simple-table-core/styles.css";

type Order = {
  id: number;
  customer: string;
  status: string;
  total: number;
  createdAt: string;
};

const columns: ColumnDef<Order>[] = [
  { accessor: "id", label: "ID", width: 80, type: "number", pinned: "left" },
  {
    accessor: "customer",
    label: "Customer",
    width: "1fr",
    minWidth: 160,
    type: "string",
    sortable: true,
    filterable: true,
  },
  {
    accessor: "status",
    label: "Status",
    width: 130,
    type: "string",
    sortable: true,
    filterable: true,
    editable: true,
  },
  {
    accessor: "total",
    label: "Total",
    width: 120,
    type: "number",
    align: "right",
    sortable: true,
    valueFormatter: ({ value }) => \`$\${Number(value).toFixed(2)}\`,
  },
  { accessor: "createdAt", label: "Created", width: 140, type: "date", sortable: true },
];

// 10,000 rows: only the visible ones are rendered, the rest are virtualized.
const statuses = ["Pending", "Paid", "Shipped", "Refunded"];
const rows: Order[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: i + 1,
  customer: \`Customer \${i + 1}\`,
  status: statuses[i % statuses.length],
  total: Math.round(Math.random() * 50_000) / 100,
  createdAt: new Date(2026, 0, 1 + (i % 365)).toISOString().slice(0, 10),
}));

const table = new SimpleTableVanilla<Order>(document.getElementById("grid")!, {
  columns,
  rows,
  getRowId: ({ row }) => row.id,
  height: "500px",
  columnResizing: true,
  onCellEdit: ({ accessor, newValue, row }) => {
    console.log(\`Order \${row.id}: \${String(accessor)} changed to\`, newValue);
  },
});
table.mount();

// Export what the user is looking at (filters and sort applied).
document.getElementById("export")?.addEventListener("click", () => {
  table.getAPI().exportToCSV();
});
`;

export default function BestJavascriptDataGridsPage() {
  return (
    <BlogLayout>
      <section className="bg-linear-to-r from-blue-50 to-purple-50 dark:from-blue-900 dark:to-purple-900 rounded-xl p-4 md:p-8 mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-center text-gray-900 dark:text-gray-100">
          Best JavaScript Data Grids in 2026
        </h1>
        <p className="text-lg max-w-3xl mx-auto text-center text-gray-700 dark:text-gray-300">
          A JavaScript data grid is the component that turns rows of data into something users can
          sort, filter, edit and scroll through by the hundred thousand. Here are the options worth
          evaluating, with quick picks first and then license, measured bundle size and npm
          downloads side by side.
        </p>
        <p className="mt-3 text-sm text-center text-gray-600 dark:text-gray-400">
          Last updated December 14, 2026. Versions and weekly downloads read from npm that day,
          bundle sizes measured that day. We build Simple Table, so it is in this list; we have
          tried to describe its trade-offs as plainly as the others.
        </p>
      </section>

      <article className="space-y-8">
        <section id="quick-picks">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faTrophy} className="text-amber-500" />
              Quick picks: which JavaScript data grid to use
            </h2>
            <ul className="space-y-3 text-gray-700 dark:text-gray-300">
              <li>
                <strong>Enterprise features and a budget:</strong>{" "}
                <Link href="#ag-grid" className="text-blue-600 dark:text-blue-400 hover:underline">AG Grid</Link>.
                Pivoting, Excel export and server-side row models are mature, but they are in the
                paid Enterprise edition.
              </li>
              <li>
                <strong>Spreadsheet-style editing:</strong>{" "}
                <Link href="#handsontable" className="text-blue-600 dark:text-blue-400 hover:underline">Handsontable</Link>,
                if a commercial license is acceptable.
              </li>
              <li>
                <strong>You want to build the UI yourself:</strong>{" "}
                <Link href="#tanstack-table" className="text-blue-600 dark:text-blue-400 hover:underline">TanStack Table</Link>.
                Headless, MIT, about 15 kB.
              </li>
              <li>
                <strong>A free full grid for vanilla JavaScript:</strong>{" "}
                <Link href="#tabulator" className="text-blue-600 dark:text-blue-400 hover:underline">Tabulator</Link>{" "}
                or{" "}
                <Link href="#simple-table" className="text-blue-600 dark:text-blue-400 hover:underline">Simple Table</Link>.
                Tabulator has the longer track record and XLSX/PDF export; Simple Table includes
                grouping and pivot and has official React, Vue, Angular, Svelte and Solid adapters.
              </li>
              <li>
                <strong>A small searchable table, not a full grid:</strong>{" "}
                <Link href="#gridjs" className="text-blue-600 dark:text-blue-400 hover:underline">Grid.js</Link>,
                about 17 kB.
              </li>
              <li>
                <strong>One web component for any framework:</strong>{" "}
                <Link href="#revogrid" className="text-blue-600 dark:text-blue-400 hover:underline">RevoGrid</Link>.
              </li>
            </ul>
          </div>
        </section>

        <section id="comparison">
          <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
            <FontAwesomeIcon icon={faBalanceScale} className="text-blue-500" />
            JavaScript data grids compared
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr className="text-left text-gray-900 dark:text-gray-100">
                  <th className="p-2 border-b border-gray-200 dark:border-gray-700">Library</th>
                  <th className="p-2 border-b border-gray-200 dark:border-gray-700">Latest version</th>
                  <th className="p-2 border-b border-gray-200 dark:border-gray-700">License</th>
                  <th className="p-2 border-b border-gray-200 dark:border-gray-700">Approach</th>
                  <th className="p-2 border-b border-gray-200 dark:border-gray-700">Gzipped JS (measured)</th>
                  <th className="p-2 border-b border-gray-200 dark:border-gray-700">Weekly npm downloads</th>
                </tr>
              </thead>
              <tbody className="text-gray-700 dark:text-gray-300">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.name} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="p-2 font-medium">
                      <Link href={`#${row.anchor}`} className="text-blue-600 dark:text-blue-400 hover:underline">
                        {row.name}
                      </Link>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{row.pkg}</div>
                    </td>
                    <td className="p-2">{row.version}</td>
                    <td className={`p-2 ${LICENSE_TONE_CLASS[row.licenseTone]}`}>{row.license}</td>
                    <td className="p-2">{row.approach}</td>
                    <td className="p-2">{row.size}</td>
                    <td className="p-2">{row.downloads}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
            Sizes: each library renders a small sortable, paginated table in a test app bundled with
            esbuild (minified, production mode) and gzipped, minus an empty app; CSS not included.
            The scripts are in the Simple Table repo under scripts/bundle-size. Downloads are for
            December 7 to 13, 2026. The @tanstack/table-core count includes installs pulled in by
            every TanStack adapter, so it overstates direct use.
          </p>
        </section>

        <section id="grid-vs-table">
          <h2 className="mb-4 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
            Data grid or table component?
          </h2>
          <p className="text-gray-700 dark:text-gray-300 mb-3">
            A table component renders rows and columns. A data grid handles what happens once the
            table becomes a work surface: multi-column sorting, filtering, pagination, row
            selection, inline editing, keyboard navigation, virtual scrolling, column pinning and
            resizing, export and server-side data.
          </p>
          <p className="text-gray-700 dark:text-gray-300">
            Those features interact. Filtering changes pagination, edits have to survive a re-sort,
            and virtualization must not break selection or custom cells. If you need more than two
            or three of them, a complete grid usually costs less than wiring them together yourself.
            If you need none of them, a plain HTML table or Grid.js is fine.
          </p>
        </section>

        {LIBRARIES.map((lib) => (
          <section key={lib.anchor} id={lib.anchor}>
            <h2 className="mb-3 text-gray-900 dark:text-gray-100 text-2xl font-semibold">{lib.name}</h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">{lib.summary}</p>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="rounded-lg border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 p-4">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Pick it if</h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700 dark:text-gray-300">
                  {lib.pickIf.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-4">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Watch out for</h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700 dark:text-gray-300">
                  {lib.watchOut.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
            {lib.link ? (
              <p className="mt-3 text-sm">
                <Link href={lib.link.href} className="text-blue-600 dark:text-blue-400 hover:underline">
                  {lib.link.label}
                </Link>
              </p>
            ) : null}
          </section>
        ))}

        <section id="others">
          <h2 className="mb-3 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
            Other JavaScript grids you will run into
          </h2>
          <ul className="list-disc pl-6 space-y-2 text-gray-700 dark:text-gray-300">
            <li>
              <strong>DataTables</strong> (datatables.net): the long-running choice for enhancing an
              existing HTML table in server-rendered apps. The core is MIT; the Editor extension for
              inline editing is commercial.
            </li>
            <li>
              <strong>Commercial suites</strong> such as Kendo UI, DevExtreme, Syncfusion and Wijmo:
              capable grids sold as part of larger component bundles. Worth it if you will use the
              rest of the suite.
            </li>
            <li>
              <strong>Framework-only grids</strong> such as MUI X Data Grid (React) are covered in our{" "}
              <Link href="/blog/best-react-table-libraries-2026" className="text-blue-600 dark:text-blue-400 hover:underline">
                React table libraries comparison
              </Link>
              .
            </li>
          </ul>
        </section>

        <section id="how-to-choose">
          <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
            <FontAwesomeIcon icon={faListCheck} className="text-blue-500" />
            How to choose: a one-day proof of concept
          </h2>
          <p className="text-gray-700 dark:text-gray-300 mb-3">
            Feature checklists make every grid look the same. Build your hardest real screen with
            your two or three finalists instead, and check:
          </p>
          <ol className="list-decimal pl-6 space-y-2 text-gray-700 dark:text-gray-300">
            <li>
              <strong>Your real row count.</strong> Load production-sized data. Virtualization fixes
              rendering, but very large remote datasets still need server-side sorting and filtering.
            </li>
            <li>
              <strong>Your awkward interactions.</strong> Edit a cell, re-sort, filter, then export.
              Pin a column and scroll horizontally. These combinations are where grids differ.
            </li>
            <li>
              <strong>Custom cells.</strong> Render a status badge, a link and an action button.
              See how much code that takes and whether it stays fast while scrolling.
            </li>
            <li>
              <strong>License and cost.</strong> Read the license before you write code. Paid tiers,
              per-developer pricing and non-commercial clauses change the total cost.
            </li>
            <li>
              <strong>Shipped bundle size.</strong> Measure the built app. A tiny headless core plus
              virtualization, editing and export add-ons can end up larger than a complete grid.
            </li>
          </ol>
        </section>

        <section id="example">
          <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
            <FontAwesomeIcon icon={faCode} className="text-blue-500" />
            Example: a 10,000-row grid in plain TypeScript
          </h2>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            This is what the proof of concept looks like with Simple Table: a pinned ID column,
            sortable and filterable columns, an editable status, a formatted currency column, row
            virtualization and CSV export, with no framework. The same column definitions work in
            the React, Vue, Angular, Svelte and Solid adapters.
          </p>
          <InstallCommandBox
            command="npm install simple-table-core"
            framework="vanilla"
            stackBlitzUrl={getStackBlitzUrl("quick-start", "vanilla")}
            stackBlitzLabel="Try the vanilla quick start in StackBlitz"
            npmUrl={getNpmPackageUrl("simple-table-core")}
            analyticsLocation="blog_best_javascript_data_grids"
            className="mb-4"
          />
          <CodeBlock code={EXAMPLE_CODE} language="typescript" />
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
            More detail in the{" "}
            <Link href="/docs/quick-start" className="text-blue-600 dark:text-blue-400 hover:underline">quick start</Link>,{" "}
            <Link href="/docs/cell-editing" className="text-blue-600 dark:text-blue-400 hover:underline">cell editing</Link>{" "}
            and{" "}
            <Link href="/docs/csv-export" className="text-blue-600 dark:text-blue-400 hover:underline">CSV export</Link>{" "}
            docs.
          </p>
        </section>

        <section id="related">
          <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
            <FontAwesomeIcon icon={faLightbulb} className="text-amber-500" />
            Related reading
          </h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <Link href="/blog/best-lightweight-javascript-data-grid" className="text-blue-600 dark:text-blue-400 hover:underline">
                Lightweight JavaScript data grids, when bundle size is the main constraint
              </Link>
            </li>
            <li>
              <Link href="/blog/best-vanilla-js-data-grid-2026" className="text-blue-600 dark:text-blue-400 hover:underline">
                Vanilla JS data grids without a framework
              </Link>
            </li>
            <li>
              <Link href="/blog/data-grid-virtual-scrolling-javascript" className="text-blue-600 dark:text-blue-400 hover:underline">
                Data grid virtual scrolling in JavaScript
              </Link>
            </li>
            <li>
              <Link href="/blog/simple-table-vs-jspreadsheet" className="text-blue-600 dark:text-blue-400 hover:underline">
                Simple Table vs Jspreadsheet for Excel-like tables
              </Link>
            </li>
          </ul>
        </section>

        <CallToActionCard
          title="Try a free JavaScript data grid"
          description="Simple Table ships sorting, filtering, editing, grouping, pivot, pinning and virtualization in one MIT-licensed package, for vanilla TypeScript and every major framework."
          location="blog_best_javascript_data_grids_cta"
          primaryButton={{ text: "Get started", href: "/docs/quick-start" }}
          secondaryButton={{ text: "Vanilla JS setup", href: "/frameworks/vanilla" }}
        />
      </article>
    </BlogLayout>
  );
}
