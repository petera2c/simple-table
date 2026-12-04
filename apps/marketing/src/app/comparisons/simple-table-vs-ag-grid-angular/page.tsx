import type { Metadata } from "next";
import { faBolt, faDollarSign, faShieldHalved, faTrophy } from "@fortawesome/free-solid-svg-icons";
import FrameworkVsCompetitorLayout from "@/components/comparisons/FrameworkVsCompetitorLayout";
import { SEO_STRINGS } from "@/constants/strings/seo";
import { SIMPLE_TABLE_SIZES } from "@/constants/packageInfo";

const TITLE = "Simple Table vs AG Grid Angular: Free Angular Data Grid Comparison";
const DESCRIPTION =
  "Compare Simple Table for Angular against AG Grid Angular: features, pricing, bundle size, standalone-component support, and migration paths. The MIT-licensed alternative for Angular 17+ teams.";
const CANONICAL = "/comparisons/simple-table-vs-ag-grid-angular";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords:
    "simple-table vs ag-grid angular, ag-grid angular alternative, free angular data grid, angular 17 data grid, ag grid enterprise alternative angular, ngx datatable alternative, angular standalone data grid",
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

export default function SimpleTableVsAgGridAngularPage() {
  return (
    <FrameworkVsCompetitorLayout
      title={TITLE}
      subtitle="A side-by-side comparison of @simple-table/angular and AG Grid Angular for teams choosing a data grid in 2026."
      canonicalPath={CANONICAL}
      datePublished="2026-04-26"
      dateModified="2026-04-26"
      framework="angular"
      competitorName="AG Grid Angular"
      competitorPackage="ag-grid-angular"
      heroBadges={[
        { icon: faTrophy, label: "Best for Angular 17+" },
        { icon: faBolt, label: "1M+ rows virtualization" },
        { icon: faDollarSign, label: "Free for everyone" },
        { icon: faShieldHalved, label: "Standalone components" },
      ]}
      introParagraphs={[
        "AG Grid Angular is the de-facto enterprise data grid for Angular: deep feature surface, mature pivoting, and decades of refinement. Community includes core grid features such as column pinning, sorting, filtering, and the Infinite Row Model. AG Grid Enterprise (per-developer commercial license) unlocks grouping, aggregations, tree data, pivoting, integrated charts, status bar, master/detail, and the Server-Side Row Model.",
        "Simple Table for Angular ships those same headline features (virtualization for 1M+ rows, pinning, row grouping with aggregations, inline cell editing, custom renderers, themes) under the MIT license, free for everyone. It's published as @simple-table/angular and supports Angular 17+ standalone components, signals, Ivy AOT, and TypeScript strict mode out of the box.",
        "If you're choosing an Angular data grid in 2026 without an enterprise budget, this comparison covers exactly when each library is the right call.",
      ]}
      whyChooseSimpleTable={[
        "You ship Angular 17+ standalone components and want a data grid that's a single import—no module wiring.",
        "You don't have an AG Grid Enterprise license and don't want the per-developer renewal.",
        "You need virtualization, pinning, grouping, and editing free for everyone (MIT).",
        `You want a smaller bundle: about ${SIMPLE_TABLE_SIZES.angular.replace("~", "")} of JS vs about 275 kB for AG Grid Community and 600 kB for Enterprise in our Angular CLI test build.`,
        "You want a single library that also covers your React, Vue, Svelte, Solid, and vanilla TS apps via @simple-table adapters.",
      ]}
      whyChooseCompetitor={[
        "You already pay for AG Grid Enterprise and rely on pivoting, integrated charts, master/detail, or the server-side row model.",
        "You need AG Grid's specific status bar, sidebar tool panels, or context menu API.",
        "You have a deep AG Grid migration cost and your team is comfortable with its event/state model.",
        "You're standardizing on AG Grid across non-Angular stacks for consistency with existing internal tooling.",
      ]}
      featureRows={[
        {
          feature: "Standalone-component support (Angular 17+)",
          simpleTable: { verdict: "yes", note: "First-class. No NgModule required." },
          competitor: { verdict: "yes", note: "Supported, but more wiring than @simple-table/angular." },
        },
        {
          feature: "Row + column virtualization (1M+ rows)",
          simpleTable: { verdict: "yes", note: "Built-in, no flag." },
          competitor: { verdict: "yes", note: "Available in Community." },
        },
        {
          feature: "Column pinning (left / right)",
          simpleTable: { verdict: "yes", note: "MIT, free for everyone." },
          competitor: {
            verdict: "yes",
            note: "Column pinning is Community. lockPinned menu controls are Enterprise-oriented.",
          },
        },
        {
          feature: "Row grouping with aggregations",
          simpleTable: { verdict: "yes", note: "Built-in (MIT)." },
          competitor: { verdict: "no", note: "Enterprise-only." },
        },
        {
          feature: "Inline cell editing + custom editors",
          simpleTable: { verdict: "yes", note: "Use Angular components as editors." },
          competitor: { verdict: "yes", note: "Community + custom editor framework." },
        },
        {
          feature: "Custom cell / header / footer renderers",
          simpleTable: { verdict: "yes", note: "Pass any Angular component." },
          competitor: { verdict: "yes", note: "Cell renderer framework." },
        },
        {
          feature: "Tree data / hierarchical rows",
          simpleTable: { verdict: "yes", note: "Built-in nested rows." },
          competitor: { verdict: "no", note: "Tree data is AG Grid Enterprise." },
        },
        {
          feature: "Pivoting",
          simpleTable: { verdict: "yes", note: "Declarative matrix pivot via props / TableAPI." },
          competitor: { verdict: "yes", note: "Pivot mode is Enterprise." },
        },
        {
          feature: "Integrated charts",
          simpleTable: { verdict: "no", note: "Use external charting (ngx-charts, ECharts)." },
          competitor: { verdict: "yes", note: "Integrated Charts is Enterprise." },
        },
        {
          feature: "TypeScript strict mode",
          simpleTable: { verdict: "yes", note: "First-class types." },
          competitor: { verdict: "yes", note: "Mature types." },
        },
        {
          feature: "License",
          simpleTable: { verdict: "yes", note: "MIT. Free for everyone. Pro is optional support." },
          competitor: { verdict: "partial", note: "AG Grid Community is MIT; AG Grid Enterprise is per-developer commercial." },
        },
      ]}
      pricingRows={[
        {
          tier: "Free / OSS",
          simpleTable: "MIT, full feature surface, free for everyone",
          competitor:
            "Community MIT (pinning, Infinite Row Model, core grid). Enterprise for grouping, aggregations, tree data, pivoting, charts",
        },
        { tier: "Single dev / startup", simpleTable: "Free for everyone", competitor: "AG Grid Enterprise: per-developer license" },
        { tier: "Team with support needs", simpleTable: "Optional paid Pro support (no license needed, same MIT code)", competitor: "AG Grid Enterprise scales per dev" },
      ]}
      bundleSizeNote={
        <>
          Bundle, from Angular CLI production builds in December 2026 (estimated transfer size
          minus an empty app): Simple Table for Angular added about{" "}
          {SIMPLE_TABLE_SIZES.angular.replace("~", "")} of JS (plus a 9 kB stylesheet), AG Grid
          Community with all community modules about 275 kB, and AG Grid Enterprise with all
          modules about 600 kB. For Angular apps where bundle budget matters (PWAs, SSR cold
          starts), the difference is meaningful.
        </>
      }
      installCommand="npm install @simple-table/angular"
      migrationCallout={
        <>
          The same data shape (<code>columns</code> / <code>rows</code>) replaces AG Grid&apos;s
          <code> columnDefs</code> / <code>rowData</code>. Inputs match AG Grid&apos;s <code>[gridOptions]</code> philosophy but as plain Angular inputs.
        </>
      }
      faqs={[
        {
          question: "Is Simple Table really a free alternative to AG Grid Angular?",
          answer:
            "Yes for any team under the MIT license. Simple Table includes column pinning, row grouping with aggregations, virtualization, and inline editing. On AG Grid, pinning and core grid features are Community; grouping, aggregations, tree data, and pivoting require Enterprise. Simple Table Pro/Enterprise is per product rather than per developer.",
        },
        {
          question: "Does Simple Table support Angular 17+ standalone components?",
          answer:
            "Yes. Import SimpleTableImports on a standalone component or NgModule. That brings in the table and the page-template directives. You do not need an NgModule wrapper.",
        },
        {
          question: "How big is the bundle compared to AG Grid Angular?",
          answer: `In our Angular CLI test build, Simple Table for Angular added about ${SIMPLE_TABLE_SIZES.angular.replace("~", "")} of gzipped JS, AG Grid Community about 275 kB, and AG Grid Enterprise about 600 kB. The method is on our benchmarks page.`,
        },
        {
          question: "Can I migrate gradually from AG Grid to Simple Table?",
          answer:
            "Yes. The data shape (headers / rows) maps cleanly from AG Grid's columnDefs / rowData. You can swap one screen at a time and keep AG Grid where an interactive Pivot Panel or integrated charts are required.",
        },
        {
          question: "Does Simple Table support pivoting and integrated charts?",
          answer:
            "Simple Table includes declarative matrix pivoting plus an in-table Pivot Panel (enablePivotPanel in the column editor). AG Grid Enterprise still leads on mature drag-and-drop Pivot Panel UX and integrated charts.",
        },
      ]}
      conclusion={
        <>
          <p>
            For most Angular 17+ teams without a budget for AG Grid Enterprise, Simple Table for
            Angular delivers the headline features—virtualization, pinning, grouping, inline
            editing, custom renderers—MIT-licensed, with idiomatic standalone-component ergonomics
            and a fraction of the bundle.
          </p>
          <p>
            AG Grid Enterprise stays the right call today when you need its Pivot Panel UI immediately, integrated charts, master/detail,
            or the server-side row model are core to the product. For everything else, start with
            <code> @simple-table/angular</code> and keep your runtime cost predictable.
          </p>
        </>
      }
      relatedLinks={[
        { href: "/blog/angular-data-grid-simple-table", label: "Pillar guide: the best free Angular data grid in 2026" },
        { href: "/comparisons/simple-table-vs-ag-grid", label: "Simple Table vs AG Grid (cross-stack)" },
        { href: "/frameworks/angular", label: "Angular integration hub" },
      ]}
    />
  );
}
