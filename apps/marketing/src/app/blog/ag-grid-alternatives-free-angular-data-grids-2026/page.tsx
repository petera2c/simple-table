import type { Metadata } from "next";
import Link from "next/link";
import CompetitorBlogLayout from "@/components/blog/CompetitorBlogLayout";
import { SEO_STRINGS } from "@/constants/strings/seo";
import { agGridAlternativesAngularPost } from "@/constants/blogPosts";

export const metadata: Metadata = {
  title: agGridAlternativesAngularPost.title,
  description: agGridAlternativesAngularPost.description,
  keywords:
    "free ag grid alternatives angular, ag grid alternative angular, ag grid alternatives angular, ag grid enterprise alternative angular, ngx-datatable alternative, primeng table alternative, simple table angular",
  openGraph: {
    title: agGridAlternativesAngularPost.title,
    description: agGridAlternativesAngularPost.description,
    type: "article",
    images: [SEO_STRINGS.site.ogImage],
    siteName: SEO_STRINGS.site.name,
  },
  twitter: {
    card: "summary_large_image",
    title: agGridAlternativesAngularPost.title,
    description: agGridAlternativesAngularPost.description,
    creator: SEO_STRINGS.site.creator,
    images: SEO_STRINGS.site.ogImage.url,
  },
  alternates: { canonical: `/blog/${agGridAlternativesAngularPost.slug}` },
};

export default function Page() {
  return (
    <CompetitorBlogLayout
      slug={agGridAlternativesAngularPost.slug}
      title={agGridAlternativesAngularPost.title}
      subtitle="Free AG Grid alternatives for Angular: MIT-licensed options that cover what AG Grid Enterprise charges for. Compare Simple Table for Angular, ngx-datatable, PrimeNG Table, and Angular Material mat-table, with no per-developer licensing."
      competitorName="AG Grid (and the field)"
      framework="angular"
      heroBadges={["AG Grid alternatives", "Free & MIT", "2026"]}
      datePublished={agGridAlternativesAngularPost.createdAt}
      dateModified={agGridAlternativesAngularPost.updatedAt}
      introParagraphs={[
        "AG Grid is dominant for a reason: it's powerful, well-documented, and feature-complete. But the Enterprise tier ($999 per developer, perpetual) puts the most-used features (grouping with aggregations, pivoting, master/detail, tree data, integrated charts) behind a paywall. This page covers free AG Grid alternatives for Angular: libraries that are free in production and cover some or all of what Enterprise charges for.",
        <>
          Looking for the best Angular data grid overall, including paid options like Kendo and
          DevExtreme? Read{" "}
          <Link href="/blog/best-angular-data-grids-2026" className="underline">
            Best Angular data grids in 2026
          </Link>
          . This page is narrower: which free grids can replace AG Grid, and when.
        </>,
        "We compare four free, MIT-licensed options: Simple Table for Angular, ngx-datatable, PrimeNG Table, and Angular Material's mat-table. Each has a sweet spot. The right pick depends on your bundle constraints, feature mix, design system, and whether you need grouping or pivoting without a commercial license.",
        "Disclosure: we build Simple Table for Angular. Of these four it covers the most AG Grid Enterprise features for free, but every Angular team's situation is a little different, so we walk through who each free library is for.",
      ]}
      comparisonRows={[
        { feature: "License", competitor: { value: "Mixed (MIT + commercial Enterprise)", tone: "neutral" }, simpleTable: { value: "MIT", tone: "good" } },
        { feature: "Per-developer fees", competitor: { value: "AG Enterprise: $999/dev; Kendo: $649+", tone: "bad" }, simpleTable: { value: "$0", tone: "good" } },
        { feature: "Standalone components", competitor: { value: "All viable options support it", tone: "good" }, simpleTable: { value: "First-class", tone: "good" } },
        { feature: "Signals-native API", competitor: { value: "Mixed", tone: "neutral" }, simpleTable: { value: "No: classic @Input()s (pass signal values in the template)", tone: "neutral" } },
        { feature: "Built-in virtualization", competitor: { value: "AG / Kendo: yes; mat-table: via CDK", tone: "neutral" }, simpleTable: { value: "Yes", tone: "good" } },
        { feature: "Built-in column pinning", competitor: { value: "AG / Kendo / PrimeNG: yes; mat-table: manual", tone: "neutral" }, simpleTable: { value: "Yes", tone: "good" } },
        { feature: "Built-in grouping + aggregations", competitor: { value: "AG: Enterprise; Kendo: yes; PrimeNG/mat-table: manual", tone: "neutral" }, simpleTable: { value: "Yes (MIT)", tone: "good" } },
        { feature: "Built-in inline editing", competitor: { value: "All viable options support it", tone: "good" }, simpleTable: { value: "Yes", tone: "good" } },
        { feature: "Bundle size (gzipped)", competitor: { value: "~43 kB (ngx-datatable) to ~275 kB (AG Grid Community) JS in our Angular CLI test build", tone: "neutral" }, simpleTable: { value: "~103 kB JS (Angular CLI test build), plus ~9 kB CSS", tone: "neutral" } },
      ]}
      whyChoose={{
        competitor: {
          title: "Pick another option when…",
          items: [
            "You already have a major investment in AG Grid Enterprise and use Enterprise-only features.",
            "PrimeNG / Material is your design system and the data grid should match.",
            "You need commercial support contracts (Kendo, AG Grid Enterprise).",
            "Your needs are basic enough that mat-table is enough.",
          ],
        },
        simpleTable: {
          title: "Pick Simple Table for Angular when…",
          items: [
            "You want grouping with aggregations free for everyone (MIT).",
            "You're starting greenfield with Angular 17/18/19 and standalone components.",
            "You want a single engine across React / Vue / Svelte / Solid / Vanilla.",
            "You want grouping with aggregations, pinning, and editing without an Enterprise license.",
            "You don't want to manage license renewals.",
          ],
        },
      }}
      scenarios={[
        {
          emoji: "🏆",
          title: "Greenfield Angular 19 SaaS, no legacy",
          body: "Brand-new project, standalone components, free grouping and pinning needed.",
          recommendation: "simpleTable",
          recommendationLabel: "Pick Simple Table for Angular for free grouping and pinning. If bundle size matters most and you only need a basic table, ngx-datatable or mat-table are smaller.",
        },
        {
          emoji: "🎨",
          title: "Angular Material design system",
          body: "Material is the design system; data grid needs to match Material density and tokens.",
          recommendation: "simpleTable",
          recommendationLabel: "Use Simple Table with Material-tuned CSS variables, or stay on mat-table for native fidelity.",
        },
        {
          emoji: "💼",
          title: "Existing AG Grid Enterprise with pivoting",
          body: "Pivoting and master/detail are core; renewal is committed.",
          recommendation: "competitor",
          recommendationLabel: "Need a Pivot Panel today? AG Grid Enterprise has a mature DnD panel. Simple Table ships declarative matrix pivoting plus enablePivotPanel in the column editor.",
        },
        {
          emoji: "📈",
          title: "Internal admin tools across stacks (Angular + React)",
          body: "Platform team wants one shared grid engine for both apps.",
          recommendation: "simpleTable",
          recommendationLabel: "Pick Simple Table: same engine ships in @simple-table/react and @simple-table/angular.",
        },
        {
          emoji: "🧱",
          title: "Stable ngx-datatable codebase, basic features",
          body: "Three internal tables, sort + paginate only.",
          recommendation: "competitor",
          recommendationLabel: "Stay on ngx-datatable: migration cost isn't worth it for basic usage.",
        },
      ]}
      faqs={[
        { question: "What's the best free Angular data grid in 2026?", answer: "For most new Angular projects, Simple Table for Angular: it's MIT-licensed (free for everyone) and ships virtualization, pinning, grouping, and editing in one package. PrimeNG Table is the better fit if you've already adopted PrimeNG; mat-table is fine for basic features." },
        { question: "Is AG Grid Community enough?", answer: "It depends. AG Grid Community covers virtualization, pinning, sort, and filter, but row grouping with aggregations, pivoting, and tree data are Enterprise-only. Many teams discover the gap mid-project." },
        { question: "Which alternative has the best signals support?", answer: "None of these is fully signals-based yet. Simple Table for Angular uses classic @Input()s, so you pass signal values in the template (for example [rows]=\"rows()\"), the same as ngx-datatable and mat-table. Check each library's current docs if signal inputs matter to you." },
        { question: "Should I switch from ngx-datatable?", answer: "If you're modernizing to standalone components and signals or you've outgrown ngx-datatable's basic feature set, yes. If you're stable and your needs are basic, the migration cost may not be worth it." },
      ]}
      conclusionParagraphs={[
        "There's no single right answer for every Angular team. The fastest decision: if your needs include grouping with aggregations or pinning, you don't have a Kendo / PrimeNG dependency, and you don't want to pay AG Grid Enterprise, pick Simple Table for Angular.",
        "If you're committed to a design system (Material, PrimeNG) or enterprise vendor (Kendo, AG Grid Enterprise), stay where you are and let your teammates know what's possible elsewhere when they hit a feature wall.",
      ]}
      relatedLinks={[
        { href: "/blog/best-angular-data-grids-2026", label: "Best Angular data grid in 2026 (all options, including commercial)" },
        { href: "/blog/simple-table-vs-ag-grid-angular", label: "Simple Table vs AG Grid Angular" },
        { href: "/blog/simple-table-vs-ngx-datatable", label: "Simple Table vs ngx-datatable" },
        { href: "/blog/simple-table-vs-primeng-table", label: "Simple Table vs PrimeNG Table" },
        { href: "/blog/simple-table-vs-angular-material-table", label: "Simple Table vs Angular Material mat-table" },
        { href: "/frameworks/angular", label: "Angular integration hub" },
      ]}
      ctaTitle="Pick the right Angular data grid for 2026"
      ctaDescription="Simple Table for Angular ships virtualization, pinning, grouping, and editing in one MIT-licensed package, free for everyone."
    />
  );
}
