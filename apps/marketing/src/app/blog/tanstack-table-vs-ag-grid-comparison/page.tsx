import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTable,
  faCode,
  faCheckCircle,
  faBalanceScale,
  faChartLine,
  faDollarSign,
  faLightbulb,
  faTrophy,
  faExclamationTriangle,
  faThumbsUp,
  faThumbsDown,
  faCrown,
  faBolt,
  faShieldAlt,
  faGraduationCap,
  faClock,
} from "@fortawesome/free-solid-svg-icons";
import { Metadata } from "next";
import Link from "next/link";
import { SEO_STRINGS } from "@/constants/strings/seo";
import BlogLayout from "@/components/BlogLayout";
import CallToActionCard from "@/components/CallToActionCard";
import ColumnSortingDemoWrapper from "@/components/blog/ColumnSortingDemoWrapper";
import {
  buildBreadcrumbListJsonLd,
  buildFaqPageJsonLd,
  buildTechArticleJsonLd,
} from "@/utils/structuredData";
import { tanstackVsAgGridPost } from "@/constants/blogPosts";
import {
  SIMPLE_TABLE_INFO,
  AG_GRID_COMMUNITY_INFO,
  AG_GRID_ENTERPRISE_INFO,
  TANSTACK_TABLE_INFO,
} from "@/constants/packageInfo";

const FAQS: { question: string; answer: string }[] = [
  {
    question: "Is TanStack Table free?",
    answer:
      "Yes. TanStack Table (the successor to React Table; v9 shipped in August 2026) is MIT-licensed and completely free, including for commercial use, with no per-developer fees or feature tiers. The cost is development time: it is headless, so you build the table UI and add virtualization yourself.",
  },
  {
    question: "Is AG Grid free?",
    answer:
      "Partly. AG Grid Community is free and MIT-licensed, but advanced features such as row grouping, aggregation, pivoting, Excel export, master/detail, and integrated charts require an AG Grid Enterprise licence: a perpetual, per-developer licence with 1 year of updates. As of October 2026, AG Grid's pricing page shows the price once you configure a licence (1 to 10 developers, internal apps); customer-facing apps and larger teams get a quote from sales.",
  },
  {
    question: "What is the main difference between TanStack Table and AG Grid?",
    answer:
      "TanStack Table is headless: it provides table logic (sorting, filtering, pagination) but no UI, so you render everything yourself. AG Grid is batteries-included: it ships a full, styled grid you configure. TanStack maximizes control; AG Grid maximizes speed to a working grid.",
  },
  {
    question: "Which is better for large datasets?",
    answer:
      "Both can handle large datasets. AG Grid includes row virtualization out of the box, while TanStack Table needs a separate library such as TanStack Virtual. AG Grid is faster to set up for big grids, but a well-virtualized TanStack table performs comparably.",
  },
  {
    question: "Does AG Grid require a paid license for commercial use?",
    answer:
      "Only for Enterprise features. AG Grid Community can be used commercially for free. The moment you use any Enterprise feature in production you need a commercial licence for every front-end developer on the project, including developers who do not touch the grid directly (per AG Grid's pricing FAQ). Customer-facing apps require a quote from AG Grid sales.",
  },
  {
    question: "Is there a free alternative that already includes a UI?",
    answer:
      "Yes. Simple Table is an MIT-licensed React data grid that ships a complete UI plus virtualization, column pinning, row grouping, and inline editing, with about half the JavaScript of AG Grid Community in our React test build. It's free for everyone under the MIT license; Pro is optional support. You get AG Grid-style features without building the UI yourself like with TanStack Table.",
  },
];

const CANONICAL_PATH = "/blog/tanstack-table-vs-ag-grid-comparison";

export const metadata: Metadata = {
  title: SEO_STRINGS.blogPosts.tanstackVsAgGrid.title,
  description: SEO_STRINGS.blogPosts.tanstackVsAgGrid.description,
  keywords: SEO_STRINGS.blogPosts.tanstackVsAgGrid.keywords,
  openGraph: {
    title: SEO_STRINGS.blogPosts.tanstackVsAgGrid.title,
    description: SEO_STRINGS.blogPosts.tanstackVsAgGrid.description,
    type: "article",
    images: [SEO_STRINGS.site.ogImage],
    siteName: SEO_STRINGS.site.name,
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_STRINGS.blogPosts.tanstackVsAgGrid.title,
    description: SEO_STRINGS.blogPosts.tanstackVsAgGrid.description,
    creator: SEO_STRINGS.site.creator,
    images: SEO_STRINGS.site.ogImage.url,
  },
  alternates: {
    canonical: "/blog/tanstack-table-vs-ag-grid-comparison",
  },
};

export default function TanStackVsAgGridPage() {
  const articleLd = buildTechArticleJsonLd({
    title: tanstackVsAgGridPost.title,
    description: tanstackVsAgGridPost.description,
    canonicalPath: CANONICAL_PATH,
    datePublished: tanstackVsAgGridPost.createdAt,
    dateModified: tanstackVsAgGridPost.updatedAt,
  });
  const faqLd = buildFaqPageJsonLd(FAQS);
  const breadcrumbsLd = buildBreadcrumbListJsonLd([
    { name: "Home", url: "/" },
    { name: "Blog", url: "/blog" },
    { name: "TanStack Table vs AG Grid", url: CANONICAL_PATH },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsLd) }}
      />
      <BlogLayout>
      {/* Hero Section */}
      <section className="bg-linear-to-r from-blue-50 to-purple-50 dark:from-blue-900 dark:to-purple-900 rounded-xl p-4 md:p-8 mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-center text-gray-900 dark:text-gray-100">
          AG Grid vs TanStack Table (React Table): Complete Comparison (2026)
        </h1>

        <div className="flex justify-center mb-4 gap-2 flex-wrap">
          <span className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
            <FontAwesomeIcon icon={faBalanceScale} />
            Side-by-Side
          </span>
          <span className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
            <FontAwesomeIcon icon={faChartLine} />
            Data-Driven
          </span>
          <span className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
            <FontAwesomeIcon icon={faLightbulb} />
            Honest Analysis
          </span>
        </div>

        <p className="text-lg max-w-3xl mx-auto text-center text-gray-700 dark:text-gray-300">
          TanStack Table (formerly React Table) or AG Grid? We break down features, performance,
          pricing, and developer experience to help you choose the right React data grid.
        </p>
        <p className="mt-3 text-sm text-center text-gray-600 dark:text-gray-400">
          Last updated October 28, 2026. Checked against TanStack Table 9.3.1 and AG Grid 36.2.0
          on npm, and AG Grid&apos;s pricing page. Related:{" "}
          <Link href="/blog/ag-grid-pricing-license-breakdown-2026" className="underline">
            AG Grid license and pricing breakdown
          </Link>
          {" · "}
          <Link href="/comparisons/simple-table-vs-ag-grid" className="underline">
            Simple Table vs AG Grid
          </Link>
          {" · "}
          <Link href="/blog/best-react-table-libraries-2026" className="underline">
            Best React table libraries in 2026
          </Link>
        </p>
      </section>

      {/* Main Content */}
      <article className="space-y-8">
        {/* Introduction Section */}
        <section id="introduction">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <div className="prose prose-gray dark:prose-invert max-w-none">
              <p className="mb-4 text-gray-700 dark:text-gray-300">
                TanStack Table (formerly known as React Table, now at v9) and AG Grid (now at v36) represent two
                fundamentally different philosophies for building data grids in React. TanStack
                Table (React Table) is the minimalist's choice—a headless, logic-only library that
                gives you complete UI control. AG Grid is the maximalist's toolbox—a feature-packed,
                batteries-included solution with opinions about everything.
              </p>

              <p className="mb-4 text-gray-700 dark:text-gray-300">
                Both are excellent libraries backed by strong communities, but they serve different
                needs. This comprehensive comparison will help you understand which one fits your
                project, budget, and team—or whether there's a better alternative altogether.
              </p>

              <p className="mb-4 text-gray-700 dark:text-gray-300">
                We'll cover licensing, bundle size, features, performance, developer experience, and
                real-world use cases. By the end, you'll know exactly which library (if either) is
                right for you.
              </p>
            </div>
          </div>
        </section>

        {/* Quick Comparison */}
        <section id="quick-comparison">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faTrophy} className="text-gold-500" />
              Quick Comparison at a Glance
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-gray-300 dark:border-gray-600">
                    <th className="text-left p-3 font-semibold text-gray-900 dark:text-gray-100">
                      Criteria
                    </th>
                    <th className="text-left p-3 font-semibold text-gray-900 dark:text-gray-100">
                      TanStack Table (React Table)
                    </th>
                    <th className="text-left p-3 font-semibold text-gray-900 dark:text-gray-100">
                      AG Grid
                    </th>
                    <th className="text-left p-3 font-semibold text-gray-900 dark:text-gray-100">
                      Simple Table
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 font-medium text-gray-900 dark:text-gray-100">License</td>
                    <td className="p-3 text-green-600 dark:text-green-400">MIT (Free)</td>
                    <td className="p-3 text-gray-700 dark:text-gray-300">
                      Community MIT · Enterprise paid per developer
                    </td>
                    <td className="p-3 text-green-600 dark:text-green-400">
                      MIT
                    </td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 font-medium text-gray-900 dark:text-gray-100">
                      Bundle Size
                    </td>
                    <td className="p-3 text-gray-700 dark:text-gray-300">
                      {TANSTACK_TABLE_INFO.bundleSizeMinGzip}
                    </td>
                    <td className="p-3 text-red-600 dark:text-red-400">
                      {AG_GRID_COMMUNITY_INFO.bundleSizeMinGzip}
                    </td>
                    <td className="p-3 text-green-600 dark:text-green-400 font-bold">
                      {SIMPLE_TABLE_INFO.bundleSizeMinGzip}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 font-medium text-gray-900 dark:text-gray-100">
                      UI Included
                    </td>
                    <td className="p-3 text-red-600 dark:text-red-400">No (headless)</td>
                    <td className="p-3 text-green-600 dark:text-green-400">Yes</td>
                    <td className="p-3 text-green-600 dark:text-green-400">Yes</td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 font-medium text-gray-900 dark:text-gray-100">
                      Learning Curve
                    </td>
                    <td className="p-3 text-amber-600 dark:text-amber-400">Steep</td>
                    <td className="p-3 text-amber-600 dark:text-amber-400">Steep</td>
                    <td className="p-3 text-green-600 dark:text-green-400">Gentle</td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 font-medium text-gray-900 dark:text-gray-100">
                      Time to First Table
                    </td>
                    <td className="p-3 text-gray-700 dark:text-gray-300">~2–4 hours</td>
                    <td className="p-3 text-gray-700 dark:text-gray-300">~1–2 hours</td>
                    <td className="p-3 text-green-600 dark:text-green-400 font-bold">
                      Often under an hour
                    </td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 font-medium text-gray-900 dark:text-gray-100">TypeScript</td>
                    <td className="p-3 text-green-600 dark:text-green-400">Excellent</td>
                    <td className="p-3 text-green-600 dark:text-green-400">Good</td>
                    <td className="p-3 text-green-600 dark:text-green-400">Excellent</td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 font-medium text-gray-900 dark:text-gray-100">Best For</td>
                    <td className="p-3 text-gray-700 dark:text-gray-300">Custom UIs</td>
                    <td className="p-3 text-gray-700 dark:text-gray-300">Complex enterprise</td>
                    <td className="p-3 text-gray-700 dark:text-gray-300">Quick setup</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <CallToActionCard
          location="blog_tanstack_mid_glance"
          title="Prefer a UI-included grid without the AG Grid bill?"
          description="Install Simple Table in minutes — or copy a paste-ready AI prompt to scaffold a table in your stack."
          primaryButton={{
            text: "Install Simple Table",
            href: "/docs/installation",
          }}
          secondaryButton={{
            text: "Copy AI prompt",
            action: "copyPrompt",
          }}
        />

        {/* Philosophy Differences */}
        <section id="philosophy">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faLightbulb} className="text-blue-500" />
              Core Philosophy: Headless vs Batteries-Included
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-blue-200 dark:border-blue-700 rounded-lg p-6 bg-blue-50 dark:bg-blue-900/20">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                  <FontAwesomeIcon icon={faCode} className="text-blue-500" />
                  TanStack Table (React Table): Headless
                </h3>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  <strong>Philosophy:</strong> "We handle the logic, you handle the UI." (Formerly
                  React Table, now TanStack Table v9)
                </p>
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>Provides hooks and utilities for table logic</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>Zero opinions about rendering or styling</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>You build the table markup yourself</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>Ultimate flexibility and control</span>
                  </li>
                </ul>
                <div className="mt-4 p-3 bg-white dark:bg-gray-800 rounded border border-blue-300 dark:border-blue-700">
                  <p className="text-xs text-gray-700 dark:text-gray-300">
                    <strong>Result:</strong> You get exactly what you build—nothing more, nothing
                    less.
                  </p>
                </div>
              </div>

              <div className="border border-purple-200 dark:border-purple-700 rounded-lg p-6 bg-purple-50 dark:bg-purple-900/20">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                  <FontAwesomeIcon icon={faTable} className="text-purple-500" />
                  AG Grid: Batteries-Included
                </h3>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  <strong>Philosophy:</strong> "We provide everything. Just configure it."
                </p>
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>Complete component with built-in UI</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>Strong opinions about rendering and behavior</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>Pass configuration, get a working grid</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>Customization through APIs and CSS</span>
                  </li>
                </ul>
                <div className="mt-4 p-3 bg-white dark:bg-gray-800 rounded border border-purple-300 dark:border-purple-700">
                  <p className="text-xs text-gray-700 dark:text-gray-300">
                    <strong>Result:</strong> Fast setup, but you work within AG Grid's framework.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* License & Pricing */}
        <section id="licensing">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faDollarSign} className="text-green-500" />
              License & Pricing: Community vs Enterprise Costs
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-green-200 dark:border-green-700 rounded-lg p-6 bg-green-50 dark:bg-green-900/20">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                  <FontAwesomeIcon icon={faShieldAlt} className="text-green-500" />
                  TanStack Table
                </h3>
                <div className="mb-4">
                  <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                    $0
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Forever. No catches.
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>MIT licensed—completely free</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>All features included, no tiers</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>Commercial use allowed</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>No per-developer fees</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>No deployment restrictions</span>
                  </li>
                </ul>
              </div>

              <div className="border border-red-200 dark:border-red-700 rounded-lg p-6 bg-red-50 dark:bg-red-900/20">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                  <FontAwesomeIcon icon={faDollarSign} className="text-red-500" />
                  AG Grid
                </h3>
                <div className="mb-4">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Community (Free):
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">$0</div>
                  <div className="text-xs text-amber-600 dark:text-amber-400 mb-3">
                    Core grid features only (no grouping/pivots/Excel)
                  </div>

                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Enterprise:</div>
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">Paid</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    per developer (perpetual + 1yr updates). Price shown after you configure a
                    licence on ag-grid.com; customer-facing apps are quoted by sales.
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded p-3 border border-red-300 dark:border-red-700">
                  <p className="text-xs text-gray-700 dark:text-gray-300 mb-2">
                    <strong>Who needs a licence:</strong>
                  </p>
                  <p className="text-sm font-bold text-red-600 dark:text-red-400">
                    Every front-end developer on the project, even those who never touch the grid
                  </p>
                </div>
                <div className="mt-3 text-xs text-gray-600 dark:text-gray-400">
                  * Enterprise features: row grouping, aggregation, Excel export, master-detail,
                  etc.
                </div>
              </div>
            </div>

            <div className="mt-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <FontAwesomeIcon icon={faExclamationTriangle} className="text-amber-500 mt-1" />
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    The License Trap
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Many teams start with AG Grid Community, then hit a paywall when they need
                    enterprise features. By then, they're locked in, and migration becomes expensive and
                    time-consuming.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bundle Size & Performance */}
        <section id="performance">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faBolt} className="text-amber-500" />
              Bundle Size & Performance
            </h2>

            <div className="space-y-4">
              <div className="bg-linear-to-r from-blue-50 to-green-50 dark:from-blue-900/30 dark:to-green-900/30 border border-green-300 dark:border-green-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Bundle Size Comparison
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      TanStack Table
                    </div>
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {TANSTACK_TABLE_INFO.bundleSizeMinGzip}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      Headless only
                    </div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-red-200 dark:border-red-700">
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      AG Grid Community
                    </div>
                    <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                      {AG_GRID_COMMUNITY_INFO.bundleSizeMinGzip}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      ~23× TanStack · ~2× Simple Table
                    </div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-green-200 dark:border-green-700">
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Simple Table
                    </div>
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {SIMPLE_TABLE_INFO.bundleSizeMinGzip}
                    </div>
                    <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                      UI included (among these three)
                    </div>
                  </div>
                </div>
              </div>

              <div className="prose prose-gray dark:prose-invert max-w-none">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  What This Means in Practice
                </h4>
                <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>TanStack Table:</strong> Lightweight but you build the UI yourself. In our
                      test build, TanStack Table plus TanStack Virtual came to about 26 kB before
                      your own styling and components.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>AG Grid:</strong> Heavy out of the box. Enterprise is{" "}
                      {AG_GRID_ENTERPRISE_INFO.bundleSizeMinGzip}. Measure on your target devices
                      before assuming a performance hit.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      <strong>Simple Table:</strong> Smallest UI-included option in this comparison.
                      Includes virtualization and core grid features in just{" "}
                      {SIMPLE_TABLE_INFO.bundleSizeMinGzip}.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Features Comparison */}
        <section id="features">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faChartLine} className="text-blue-500" />
              Feature Comparison
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-gray-300 dark:border-gray-600">
                    <th className="text-left p-3 font-semibold text-gray-900 dark:text-gray-100">
                      Feature
                    </th>
                    <th className="text-center p-3 font-semibold text-gray-900 dark:text-gray-100">
                      TanStack
                    </th>
                    <th className="text-center p-3 font-semibold text-gray-900 dark:text-gray-100">
                      AG Grid Free
                    </th>
                    <th className="text-center p-3 font-semibold text-gray-900 dark:text-gray-100">
                      AG Grid Paid
                    </th>
                    <th className="text-center p-3 font-semibold text-gray-900 dark:text-gray-100">
                      Simple Table
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 text-gray-700 dark:text-gray-300">Sorting</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 text-gray-700 dark:text-gray-300">Filtering</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 text-gray-700 dark:text-gray-300">Pagination</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 text-gray-700 dark:text-gray-300">Virtualization</td>
                    <td className="p-3 text-center text-amber-600 dark:text-amber-400">Plugin</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">
                      ✓ Built-in
                    </td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 text-gray-700 dark:text-gray-300">Row Selection</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 text-gray-700 dark:text-gray-300">Column Resizing</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 text-gray-700 dark:text-gray-300">Column Pinning</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 text-gray-700 dark:text-gray-300">Row Grouping</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-red-600 dark:text-red-400">✗</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓ ($$$)</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 text-gray-700 dark:text-gray-300">Aggregation</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-red-600 dark:text-red-400">✗</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓ ($$$)</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 text-gray-700 dark:text-gray-300">Cell Editing</td>
                    <td className="p-3 text-center text-amber-600 dark:text-amber-400">DIY</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 text-gray-700 dark:text-gray-300">Excel Export</td>
                    <td className="p-3 text-center text-amber-600 dark:text-amber-400">DIY</td>
                    <td className="p-3 text-center text-red-600 dark:text-red-400">✗</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓ ($$$)</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">CSV ✓</td>
                  </tr>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-3 text-gray-700 dark:text-gray-300">UI Included</td>
                    <td className="p-3 text-center text-red-600 dark:text-red-400">✗</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                    <td className="p-3 text-center text-green-600 dark:text-green-400">✓</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <strong>Key Insight:</strong> TanStack Table has the features but you build the UI.
                AG Grid Community covers core grid features (including column pinning); grouping,
                pivots, and Excel export need Enterprise. Simple Table includes UI plus grouping
                and editing under the MIT license (free for everyone); CSV export is built
                in—Excel export is not.
              </p>
            </div>
          </div>
        </section>

        {/* Developer Experience */}
        <section id="developer-experience">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faGraduationCap} className="text-purple-500" />
              Developer Experience & Learning Curve
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-blue-200 dark:border-blue-700 rounded-lg p-6 bg-blue-50 dark:bg-blue-900/20">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                  TanStack Table
                </h3>

                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <FontAwesomeIcon icon={faClock} className="text-blue-500" />
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      Time to First Table:
                    </span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    2-4 hours (with basic styling)
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-green-700 dark:text-green-400 mb-2 flex items-center gap-2 text-sm">
                      <FontAwesomeIcon icon={faThumbsUp} />
                      Strengths
                    </h4>
                    <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                      <li>• Excellent TypeScript support</li>
                      <li>• Great documentation</li>
                      <li>• Active community</li>
                      <li>• Clean, React-idiomatic API</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-red-700 dark:text-red-400 mb-2 flex items-center gap-2 text-sm">
                      <FontAwesomeIcon icon={faThumbsDown} />
                      Challenges
                    </h4>
                    <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                      <li>• Steep initial learning curve</li>
                      <li>• Must build UI from scratch</li>
                      <li>• Need separate virtualization library</li>
                      <li>• More code to write and maintain</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="border border-purple-200 dark:border-purple-700 rounded-lg p-6 bg-purple-50 dark:bg-purple-900/20">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3">AG Grid</h3>

                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <FontAwesomeIcon icon={faClock} className="text-purple-500" />
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      Time to First Table:
                    </span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    1-2 hours (basic config)
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-green-700 dark:text-green-400 mb-2 flex items-center gap-2 text-sm">
                      <FontAwesomeIcon icon={faThumbsUp} />
                      Strengths
                    </h4>
                    <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                      <li>• Comprehensive documentation</li>
                      <li>• Many examples and demos</li>
                      <li>• UI provided out of box</li>
                      <li>• Mature, stable codebase</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-red-700 dark:text-red-400 mb-2 flex items-center gap-2 text-sm">
                      <FontAwesomeIcon icon={faThumbsDown} />
                      Challenges
                    </h4>
                    <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                      <li>• Massive API surface to learn</li>
                      <li>• Configuration can be overwhelming</li>
                      <li>• Customization requires CSS-in-depth</li>
                      <li>• Frequent paywall surprises</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 bg-linear-to-r from-green-50 to-blue-50 dark:from-green-900/30 dark:to-blue-900/30 border border-green-300 dark:border-green-700 rounded-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                <FontAwesomeIcon icon={faCrown} className="text-green-500" />
                Simple Table: The Middle Ground
              </h3>

              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <FontAwesomeIcon icon={faClock} className="text-green-500" />
                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                    Time to First Table:
                  </span>
                </div>
                <p className="text-gray-700 dark:text-gray-300 text-sm font-bold">
                  Often under an hour for a basic production table
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
                    <span>Gentle learning curve</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
                    <span>Intuitive prop-based API</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
                    <span>UI included with customization</span>
                  </li>
                </ul>
                <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
                    <span>Excellent TypeScript support</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
                    <span>Grouping, pinning, editing included</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
                    <span>Clear, focused documentation</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Use Cases */}
        <section id="use-cases">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faLightbulb} className="text-amber-500" />
              Which Should You Choose? Use Cases
            </h2>

            <div className="space-y-4">
              <div className="border border-green-200 dark:border-green-700 rounded-lg p-6 bg-green-50 dark:bg-green-900/20">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
                  <FontAwesomeIcon icon={faTrophy} className="text-green-500" />
                  Choose Simple Table When:
                </h3>
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>You need to ship quickly without sacrificing features</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>Bundle size and performance are priorities</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>
                      You want a UI-included grid that is free for everyone (Pro is optional support)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>Your team prefers simple, intuitive APIs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-green-500 mt-1 shrink-0"
                    />
                    <span>You're building customer-facing applications</span>
                  </li>
                </ul>
                <div className="mt-4 p-3 bg-white dark:bg-gray-800 rounded border border-green-300 dark:border-green-700">
                  <p className="text-xs text-gray-700 dark:text-gray-300">
                    <strong>Best for:</strong> Most CRUD, dashboard, and admin grids that need a UI
                    without enterprise pivot/Excel depth
                  </p>
                </div>
              </div>

              <div className="border border-blue-200 dark:border-blue-700 rounded-lg p-6 bg-blue-50 dark:bg-blue-900/20">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
                  <FontAwesomeIcon icon={faCode} className="text-blue-500" />
                  Choose TanStack Table When:
                </h3>
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-blue-500 mt-1 shrink-0"
                    />
                    <span>You need absolute control over UI and rendering</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-blue-500 mt-1 shrink-0"
                    />
                    <span>Your design is highly custom and non-standard</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-blue-500 mt-1 shrink-0"
                    />
                    <span>You want complete control and don't mind building UI components</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-blue-500 mt-1 shrink-0"
                    />
                    <span>You might need to support multiple frameworks</span>
                  </li>
                </ul>
                <div className="mt-4 p-3 bg-white dark:bg-gray-800 rounded border border-blue-300 dark:border-blue-700">
                  <p className="text-xs text-gray-700 dark:text-gray-300">
                    <strong>Best for:</strong> Projects needing highly customized table UIs
                  </p>
                </div>
              </div>

              <div className="border border-red-200 dark:border-red-700 rounded-lg p-6 bg-red-50 dark:bg-red-900/20">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
                  <FontAwesomeIcon icon={faDollarSign} className="text-red-500" />
                  Choose AG Grid When:
                </h3>
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>You have budget for an Enterprise licence for every front-end developer</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>You need Excel-parity features (pivot tables, etc.)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>Internal enterprise tools where bundle size doesn't matter</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faCheckCircle}
                      className="text-red-500 mt-1 shrink-0"
                    />
                    <span>Your team is already trained on AG Grid</span>
                  </li>
                </ul>
                <div className="mt-4 p-3 bg-white dark:bg-gray-800 rounded border border-red-300 dark:border-red-700">
                  <p className="text-xs text-gray-700 dark:text-gray-300">
                    <strong>Best for:</strong> Complex enterprise apps with large budgets
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live proof */}
        <section id="live-demo">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-2 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faBolt} className="text-amber-500" />
              Try Simple Table live
            </h2>
            <p className="mb-4 text-gray-700 dark:text-gray-300">
              Same features, UI included — click a column header to sort. No headless scaffolding,
              no enterprise license.
            </p>
            <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 mb-3">
              <ColumnSortingDemoWrapper height="360px" />
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Want the full experience?{" "}
              <Link
                href="/examples/crypto"
                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
              >
                Open the live crypto demo →
              </Link>
            </p>
          </div>
        </section>

        {/* Final Verdict */}
        <section id="verdict">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm mb-8">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faCrown} className="text-gold-500" />
              The Verdict: A Third Option
            </h2>

            <div className="prose prose-gray dark:prose-invert max-w-none">
              <p className="mb-4 text-gray-700 dark:text-gray-300">
                TanStack Table and AG Grid are both excellent, well-maintained libraries with strong
                communities. Each has different tradeoffs:
              </p>

              <ul className="space-y-2 text-gray-700 dark:text-gray-300 mb-6">
                <li className="flex items-start gap-2">
                  <FontAwesomeIcon
                    icon={faExclamationTriangle}
                    className="text-amber-500 mt-1 shrink-0"
                  />
                  <span>
                    <strong>TanStack Table</strong> offers maximum flexibility and control, but
                    you'll need to build the UI layer yourself.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <FontAwesomeIcon
                    icon={faExclamationTriangle}
                    className="text-amber-500 mt-1 shrink-0"
                  />
                  <span>
                    <strong>AG Grid</strong> provides a complete solution with advanced features,
                    but requires a paid license for enterprise functionality.
                  </span>
                </li>
              </ul>

              <div className="bg-linear-to-r from-green-50 to-blue-50 dark:from-green-900/30 dark:to-blue-900/30 border-2 border-green-300 dark:border-green-700 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                  <FontAwesomeIcon icon={faTrophy} className="text-green-500" />
                  Simple Table: The Sweet Spot
                </h3>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  <strong>Simple Table bridges the gap</strong> between TanStack's "build
                  everything" approach and AG Grid's "pay everything" model. You get:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <li className="flex items-center gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
                      <span>
                        <strong>Complete UI included</strong> (unlike TanStack)
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
                      <span>
                        <strong>Free for everyone</strong> under the MIT license (unlike AG
                        Grid Enterprise)
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
                      <span>
                        <strong>Tiny bundle</strong> ({SIMPLE_TABLE_INFO.bundleSizeMinGzip})
                      </span>
                    </li>
                  </ul>
                  <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <li className="flex items-center gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
                      <span>
                        <strong>Grouping, pinning, editing included</strong> (CSV export; not Excel)
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
                      <span>
                        <strong>Easy to learn</strong> (often under an hour to a basic table)
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />
                      <span>
                        <strong>Fully customizable</strong>
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              <p className="mt-6 text-gray-700 dark:text-gray-300 text-lg">
                For many projects, <strong>Simple Table offers a practical middle ground</strong>{" "}
                between TanStack's flexibility and AG Grid's completeness—providing the features you
                need without the complexity or cost.
              </p>
            </div>
          </div>
        </section>
        {/* FAQ */}
        <section id="faq">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faLightbulb} className="text-blue-500" />
              Frequently Asked Questions
            </h2>

            <div className="space-y-3">
              {FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="group bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
                >
                  <summary className="p-4 cursor-pointer list-none flex items-start gap-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <span className="flex-1 font-semibold text-gray-900 dark:text-gray-100">
                      {faq.question}
                    </span>
                    <span className="text-gray-400 transform group-open:rotate-90 transition-transform shrink-0">
                      ›
                    </span>
                  </summary>
                  <div className="px-4 pb-4 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>

            <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
              Want the full cost picture? See our{" "}
              <Link
                href="/blog/ag-grid-pricing-license-breakdown-2026"
                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
              >
                AG Grid pricing &amp; license breakdown
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Related guides */}
        <section id="related-guides">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 md:p-6 shadow-sm mb-8">
            <h2 className="mb-4 flex items-center gap-2 text-gray-900 dark:text-gray-100 text-2xl font-semibold">
              <FontAwesomeIcon icon={faBalanceScale} className="text-purple-500" />
              Related Guides
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <li>
                <Link
                  href="/blog/best-react-table-libraries-2026"
                  className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                >
                  Best React table libraries in 2026 (ranked &amp; compared)
                </Link>
              </li>
              <li>
                <Link
                  href="/blog/tanstack-table-vs-simple-table-headless-batteries-included"
                  className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                >
                  TanStack Table vs Simple Table: headless vs batteries-included
                </Link>
              </li>
              <li>
                <Link
                  href="/blog/ag-grid-alternatives-free-react-data-grids"
                  className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                >
                  7 best free AG Grid alternatives for React
                </Link>
              </li>
              <li>
                <Link
                  href="/blog/ag-grid-pricing-license-breakdown-2026"
                  className="text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                >
                  AG Grid pricing &amp; license cost (per developer)
                </Link>
              </li>
            </ul>
          </div>
        </section>
      </article>

      {/* Call to Action */}
      <CallToActionCard
        location="blog_tanstack_vs_ag_grid"
        title="Skip the tradeoffs. Choose Simple Table."
        description="Get TanStack-style features with a built-in UI — without AG Grid pricing. Go to the docs, or copy a paste-ready AI prompt for your stack."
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
    </>
  );
}
