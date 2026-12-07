import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTable,
  faCheckCircle,
  faTrophy,
  faBalanceScale,
  faLightbulb,
} from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import type { Metadata } from "next";
import { SEO_STRINGS } from "@/constants/strings/seo";
import BlogLayout from "@/components/BlogLayout";
import CallToActionCard from "@/components/CallToActionCard";
import { bestFreeSvelteDataGridPost } from "@/constants/blogPosts";

export const metadata: Metadata = {
  title: "Best Svelte Data Grid Libraries in 2026, Compared",
  description:
    "Which Svelte data grid should you use? Quick picks, then TanStack Svelte Table, SVAR DataGrid, svelte-headless-table, Flowbite Svelte, Simple Table and more compared on license, measured bundle size and npm downloads.",
  keywords:
    "best svelte data grid, svelte datagrid, sveltekit data table, svelte 5 data grid, runes data grid, svelte-headless-table, svar datagrid, simple table svelte",
  openGraph: {
    title: "Best Svelte Data Grid Libraries in 2026, Compared",
    description:
      "Which Svelte data grid should you use? Quick picks, then TanStack Svelte Table, SVAR DataGrid, svelte-headless-table, Flowbite Svelte, Simple Table and more compared on license, measured bundle size and npm downloads.",
    type: "article",
    images: [SEO_STRINGS.site.ogImage],
    siteName: SEO_STRINGS.site.name,
  },
  twitter: {
    card: "summary_large_image",
    title: "Best Svelte Data Grid Libraries in 2026, Compared",
    description:
      "Which Svelte data grid should you use? Quick picks, then TanStack Svelte Table, SVAR DataGrid, svelte-headless-table, Flowbite Svelte, Simple Table and more compared on license, measured bundle size and npm downloads.",
    creator: SEO_STRINGS.site.creator,
    images: SEO_STRINGS.site.ogImage.url,
  },
  alternates: { canonical: `/blog/${bestFreeSvelteDataGridPost.slug}` },
};

type ComparisonRow = {
  name: string;
  version: string;
  license: string;
  licenseTone: "free" | "mixed" | "paid";
  approach: string;
  weeklyDownloads: string;
  svelte5: string;
  bestFor: string;
};

// Versions from the npm registry and weekly downloads from api.npmjs.org, read on December 7, 2026.
const COMPARISON_ROWS: ComparisonRow[] = [
  {
    name: "TanStack Svelte Table",
    version: "9.3.2",
    license: "MIT",
    licenseTone: "free",
    approach: "Headless logic, you build the UI",
    weeklyDownloads: "204K",
    svelte5: "Yes (runes support)",
    bestFor: "Full control over markup and styling",
  },
  {
    name: "SVAR DataGrid",
    version: "2.7.7 (@svar-ui/svelte-grid)",
    license: "MIT",
    licenseTone: "free",
    approach: "Full grid, SVAR suite",
    weeklyDownloads: "49K",
    svelte5: "Yes",
    bestFor: "Apps already on SVAR components",
  },
  {
    name: "Flowbite Svelte Table",
    version: "1.33.1 (flowbite-svelte)",
    license: "MIT",
    licenseTone: "free",
    approach: "Styled HTML <table>",
    weeklyDownloads: "132K (all of flowbite-svelte)",
    svelte5: "Yes",
    bestFor: "Static content tables",
  },
  {
    name: "svelte-headless-table",
    version: "0.18.3",
    license: "MIT",
    licenseTone: "free",
    approach: "Headless primitives",
    weeklyDownloads: "24K",
    svelte5: "No (Svelte 4 only)",
    bestFor: "Custom design systems on Svelte 4",
  },
  {
    name: "Simple Table",
    version: "4.3.4 (@simple-table/svelte)",
    license: "MIT, every feature free",
    licenseTone: "free",
    approach: "Full grid, no design system needed",
    weeklyDownloads: "1.9K",
    svelte5: "Yes (runes support)",
    bestFor: "Free grouping, pivot and editing on Svelte 5",
  },
  {
    name: "AG Grid (Svelte wrapper)",
    version: "0.3.0 (ag-grid-svelte)",
    license: "MIT Community, paid Enterprise",
    licenseTone: "mixed",
    approach: "Full grid via wrapper",
    weeklyDownloads: "63",
    svelte5: "Limited (community wrapper)",
    bestFor: "Existing AG Grid Enterprise licenses",
  },
];

const LICENSE_TONE_CLASS: Record<ComparisonRow["licenseTone"], string> = {
  free: "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300",
  mixed: "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300",
  paid: "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300",
};

export default function Page() {
  return (
    <BlogLayout>
      <article className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="inline-block px-3 py-1 text-sm font-medium rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200">
              Roundup
            </span>
            <span className="inline-block px-3 py-1 text-sm font-medium rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-200">
              Decision Guide
            </span>
            <span className="inline-block px-3 py-1 text-sm font-medium rounded-full bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200">
              Svelte 5 Ready
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Best Svelte Data Grid Libraries in 2026, Compared
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Which Svelte data grid should you use? Quick picks, then TanStack Svelte Table, SVAR
            DataGrid, svelte-headless-table, Flowbite Svelte, Simple Table and more compared on
            license, Svelte 5 support and npm downloads.
          </p>
          <div className="mt-4 text-sm text-gray-500 dark:text-gray-500">
            Published {bestFreeSvelteDataGridPost.createdAt} • Updated{" "}
            {bestFreeSvelteDataGridPost.updatedAt}
          </div>
        </header>

        {/* Quick Picks */}
        <section className="mb-12 p-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faTrophy} className="text-blue-600 dark:text-blue-400" />
            Quick picks
          </h2>
          <div className="space-y-3 text-gray-700 dark:text-gray-300">
            <p>
              <strong className="text-gray-900 dark:text-gray-100">
                Batteries-included for Svelte 5:
              </strong>{" "}
              Simple Table for Svelte (MIT, virtualization, pinning, grouping, editing built in)
            </p>
            <p>
              <strong className="text-gray-900 dark:text-gray-100">
                Headless primitives for Svelte 5:
              </strong>{" "}
              TanStack Svelte Table (MIT, you build the UI)
            </p>
            <p>
              <strong className="text-gray-900 dark:text-gray-100">
                Full suite components:
              </strong>{" "}
              SVAR DataGrid (MIT, if you are using SVAR's ecosystem)
            </p>
            <p>
              <strong className="text-gray-900 dark:text-gray-100">Static content tables:</strong>{" "}
              Flowbite Svelte Table (MIT, styled HTML <code>&lt;table&gt;</code>)
            </p>
            <p>
              <strong className="text-gray-900 dark:text-gray-100">
                Headless on Svelte 4 only:
              </strong>{" "}
              svelte-headless-table (MIT, no Svelte 5 support as of December 2026)
            </p>
          </div>
        </section>

        {/* Intro */}
        <section className="mb-12 prose dark:prose-invert max-w-none">
          <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
            Svelte's data grid landscape is small but mature. Most options fall into one of three
            buckets: headless primitives (TanStack Svelte Table, svelte-headless-table), suite
            components (SVAR DataGrid, Flowbite Svelte), or batteries-included (Simple Table for
            Svelte).
          </p>
          <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
            We will compare the contenders on license, Svelte 5 / runes support, weekly downloads,
            and what each one does best, so you can pick the right grid for your SvelteKit app in
            2026.
          </p>
        </section>

        {/* Comparison Table */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center gap-2">
            <FontAwesomeIcon icon={faBalanceScale} className="text-gray-600 dark:text-gray-400" />
            Svelte data grid comparison
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-gray-100">
                    Library
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-gray-100">
                    Version
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-gray-100">
                    License
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-gray-100">
                    Approach
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-gray-100">
                    Weekly DL
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-gray-100">
                    Svelte 5
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-gray-100">
                    Best for
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.name}
                    className="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                      {row.name}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.version}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-1 text-xs font-medium rounded ${LICENSE_TONE_CLASS[row.licenseTone]}`}
                      >
                        {row.license}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.approach}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                      {row.weeklyDownloads}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.svelte5}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-500">
            Versions and weekly downloads from npm, read December 7, 2026. All libraries shown are
            MIT-licensed or offer an MIT-licensed tier.
          </p>
        </section>

        {/* Individual Library Sections */}
        <section className="mb-12 prose dark:prose-invert max-w-none">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">
            Which Svelte data grid should you pick?
          </h2>

          <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-8 mb-4">
            Simple Table for Svelte
          </h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            Simple Table for Svelte is a batteries-included data grid built for Svelte 5 with runes
            support. It ships virtualization, column pinning, row grouping with aggregations, and
            inline editing in one MIT-licensed package. No design system required.
          </p>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            <strong>Best for:</strong> Teams that want a complete data grid on Svelte 5 without
            building the UI from scratch. Also a good fit if you use multiple frameworks (React,
            Vue, Angular, Solid) and want one shared engine.
          </p>
          <p>
            <Link
              href="/frameworks/svelte"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Svelte integration hub
            </Link>{" "}
            •{" "}
            <Link
              href="/blog/sveltekit-data-table-simple-table"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Pillar guide
            </Link>
          </p>

          <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-8 mb-4">
            TanStack Svelte Table
          </h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            TanStack Svelte Table (the Svelte adapter for TanStack Table v9) is headless. It gives
            you sorting, filtering, pagination, and selection logic, but you build the UI. It works
            with Svelte 5 and supports runes.
          </p>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            <strong>Best for:</strong> Teams that need full UI control and are willing to build
            virtualization, pinning, grouping, and editing themselves.
          </p>

          <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-8 mb-4">
            SVAR DataGrid
          </h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            SVAR DataGrid (@svar-ui/svelte-grid) is part of the SVAR component suite. It is
            MIT-licensed and includes virtualization, sorting, filtering, and editing. It works with
            Svelte 5.
          </p>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            <strong>Best for:</strong> Apps already using SVAR components (menus, forms, charts). If
            the data grid is your only SVAR component, a standalone alternative may be leaner.
          </p>

          <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-8 mb-4">
            svelte-headless-table
          </h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            svelte-headless-table is a popular headless primitive for Svelte 4. As of December 2026,
            its latest npm release (0.18.3, October 28, 2024) declares <code>svelte ^4.0.0</code> as
            its peer dependency. Check its GitHub repository for current Svelte 5 activity before
            choosing it for a new Svelte 5 app.
          </p>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            <strong>Best for:</strong> Custom design systems on Svelte 4. For Svelte 5, consider
            TanStack Svelte Table or Simple Table instead.
          </p>

          <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-8 mb-4">
            Flowbite Svelte Table
          </h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            Flowbite Svelte's <code>&lt;Table&gt;</code> is a styled HTML{" "}
            <code>&lt;table&gt;</code> component, not a data grid. It is great for static content
            but does not ship virtualization, pinning, or grouping.
          </p>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            <strong>Best for:</strong> Static marketing tables and content pages with 10-50 rows.
          </p>

          <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-8 mb-4">
            AG Grid (Svelte wrapper)
          </h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            AG Grid offers a community Svelte wrapper (ag-grid-svelte), but as of December 2026 it
            is at version 0.3.0 with limited adoption (63 weekly downloads). AG Grid's main strength
            is React and Angular. For Svelte, the wrapper is less mature than native Svelte options.
          </p>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            <strong>Best for:</strong> Teams with existing AG Grid Enterprise licenses who need
            Svelte support.
          </p>
        </section>

        {/* Decision Guide */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center gap-2">
            <FontAwesomeIcon icon={faLightbulb} className="text-yellow-600 dark:text-yellow-400" />
            When to pick each one
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3">
                Pick Simple Table for Svelte when...
              </h3>
              <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <FontAwesomeIcon
                    icon={faCheckCircle}
                    className="text-green-600 dark:text-green-400 mt-1 flex-shrink-0"
                  />
                  <span>
                    You want batteries-included virtualization, pinning, grouping, and editing
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <FontAwesomeIcon
                    icon={faCheckCircle}
                    className="text-green-600 dark:text-green-400 mt-1 flex-shrink-0"
                  />
                  <span>You are targeting Svelte 5 / runes today</span>
                </li>
                <li className="flex items-start gap-2">
                  <FontAwesomeIcon
                    icon={faCheckCircle}
                    className="text-green-600 dark:text-green-400 mt-1 flex-shrink-0"
                  />
                  <span>
                    You also build React / Vue / Angular / Solid surfaces and want one engine
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <FontAwesomeIcon
                    icon={faCheckCircle}
                    className="text-green-600 dark:text-green-400 mt-1 flex-shrink-0"
                  />
                  <span>You want a focused, standalone MIT-licensed grid without a suite</span>
                </li>
              </ul>
            </div>

            <div className="p-6 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3">
                Pick another option when...
              </h3>
              <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-gray-400 mt-1">•</span>
                  <span>
                    You want full UI control: pick TanStack Svelte Table or svelte-headless-table
                    (Svelte 4)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-gray-400 mt-1">•</span>
                  <span>You are using SVAR's component suite already: stay on SVAR DataGrid</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-gray-400 mt-1">•</span>
                  <span>
                    You only need a styled HTML <code>&lt;table&gt;</code>: Flowbite Svelte is
                    enough
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">
            Frequently asked questions
          </h2>
          <dl className="space-y-6">
            <div>
              <dt className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                What is the best Svelte data grid in 2026?
              </dt>
              <dd className="text-gray-700 dark:text-gray-300 leading-relaxed">
                For most teams, Simple Table for Svelte. It is MIT-licensed (free for everyone),
                batteries-included, and runes-ready. Stay headless if you want full UI control; use
                suite grids if you have adopted that suite.
              </dd>
            </div>
            <div>
              <dt className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Is svelte-headless-table still maintained?
              </dt>
              <dd className="text-gray-700 dark:text-gray-300 leading-relaxed">
                As of December 2026, its latest npm release is 0.18.3 (October 28, 2024), which
                declares <code>svelte ^4.0.0</code> as its peer dependency. Check its GitHub
                repository for current activity before choosing it for a Svelte 5 app.
              </dd>
            </div>
            <div>
              <dt className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Does Simple Table for Svelte support SvelteKit SSR?
              </dt>
              <dd className="text-gray-700 dark:text-gray-300 leading-relaxed">
                Yes. ESM-first, SSR-friendly, works with <code>@sveltejs/adapter-*</code> out of
                the box.
              </dd>
            </div>
            <div>
              <dt className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Does Simple Table for Svelte support Svelte 5 runes?
              </dt>
              <dd className="text-gray-700 dark:text-gray-300 leading-relaxed">
                Yes. Simple Table for Svelte is built for Svelte 5 and uses runes internally.
              </dd>
            </div>
          </dl>
        </section>

        {/* Conclusion */}
        <section className="mb-12 prose dark:prose-invert max-w-none">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">Conclusion</h2>
          <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
            Svelte's data grid landscape is not as crowded as React's, but the options are
            well-defined. Pick batteries-included Simple Table for Svelte unless you specifically
            want headless or have a suite-level commitment.
          </p>
          <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
            All viable options are free to start. Simple Table is MIT-licensed (free for everyone),
            the others MIT, so the decision is feature scope, runes maturity, and your team's
            appetite for building UI from primitives.
          </p>
        </section>

        {/* Related Links */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Related articles
          </h2>
          <ul className="space-y-2">
            <li>
              <Link
                href="/blog/sveltekit-data-table-simple-table"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                Pillar guide: the best free SvelteKit data table in 2026
              </Link>
            </li>
            <li>
              <Link
                href="/blog/simple-table-vs-svelte-headless-table"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                Simple Table vs svelte-headless-table: headless vs batteries-included
              </Link>
            </li>
            <li>
              <Link
                href="/blog/simple-table-vs-svar-datagrid"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                Simple Table vs SVAR DataGrid
              </Link>
            </li>
            <li>
              <Link
                href="/blog/simple-table-vs-flowbite-svelte-table"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                Simple Table vs Flowbite Svelte Table
              </Link>
            </li>
            <li>
              <Link
                href="/frameworks/svelte"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                Svelte integration hub
              </Link>
            </li>
          </ul>
        </section>

        {/* CTA */}
        <CallToActionCard
          title="Pick the right Svelte data grid for 2026"
          description="Simple Table for Svelte ships virtualization, pinning, grouping, and editing in one MIT-licensed package, built for Svelte 5."
          primaryButton={{
            text: "Get started with Svelte",
            href: "/frameworks/svelte",
          }}
          secondaryButton={{
            text: "View documentation",
            href: "/docs",
          }}
        />
      </article>
    </BlogLayout>
  );
}
