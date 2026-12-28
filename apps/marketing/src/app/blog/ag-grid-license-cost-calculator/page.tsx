import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import BlogLayout from "@/components/BlogLayout";
import CallToActionCard from "@/components/CallToActionCard";
import InstallCommandBox from "@/components/InstallCommandBox";
import AgGridCostCalculator from "@/components/blog/AgGridCostCalculator";
import { TECHNICAL_STRINGS } from "@/constants/strings/technical";
import { SEO_STRINGS } from "@/constants/strings/seo";
import { agGridLicenseCostCalculatorPost } from "@/constants/blogPosts";
import { getStackBlitzUrl } from "@/utils/getStackBlitzUrl";
import { getNpmPackageUrl } from "@/constants/frameworkIntegrationHub";

const TITLE = agGridLicenseCostCalculatorPost.title;
const DESCRIPTION = agGridLicenseCostCalculatorPost.description;
const CANONICAL = `/blog/${agGridLicenseCostCalculatorPost.slug}`;
const LAST_CHECKED = "December 28, 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords:
    "ag grid license cost, ag grid pricing calculator, ag grid cost calculator, ag grid enterprise cost, ag grid license cost per developer, ag grid enterprise license cost, ag grid pricing, how much does ag grid cost",
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "article",
    images: [SEO_STRINGS.site.ogImage],
    siteName: "Simple Table",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    creator: SEO_STRINGS.site.creator,
    images: SEO_STRINGS.site.ogImage.url,
  },
  alternates: {
    canonical: CANONICAL,
  },
};

const th = "border border-gray-300 dark:border-gray-600 p-3 text-left font-semibold";
const td = "border border-gray-300 dark:border-gray-600 p-3 align-top";
const link = "text-blue-600 dark:text-blue-400 hover:underline";

const teamRows = [1, 2, 3, 5, 8, 10].map((n) => ({
  n,
  enterprise: n * 999,
  bundle: n * 1498,
}));

const usd = (n: number) => "$" + n.toLocaleString("en-US");

const faqs = [
  {
    q: "How much does an AG Grid Enterprise license cost?",
    a: "The online list price is $999 USD per developer for AG Grid Enterprise and $1,498 per developer for the Enterprise Bundle with AG Charts. Both are perpetual licences with one year of support and updates.",
  },
  {
    q: "How many AG Grid licences does my team need?",
    a: "AG Grid says every front-end developer on the project needs a licence, including developers who do not work on the grid directly. Count the front-end developers on the project, not only the people writing grid code.",
  },
  {
    q: "Is AG Grid a yearly subscription?",
    a: "No. Enterprise licences are perpetual, so you can keep using the versions released while your licence was covered. After the first year, renewing is optional and buys more updates and support. AG Grid does not publish renewal prices.",
  },
  {
    q: "What does AG Grid cost for a customer-facing app?",
    a: "There is no public price. Online checkout is only for internal applications with 1 to 10 developers. Customer-facing applications and larger teams are quoted by AG Grid sales.",
  },
];

export default function AgGridLicenseCostCalculatorPage() {
  return (
    <BlogLayout>
      <section className="bg-linear-to-r from-blue-50 to-indigo-50 dark:from-blue-900 dark:to-indigo-900 rounded-xl p-4 md:p-8 mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-center text-gray-900 dark:text-gray-100">
          {TITLE}
        </h1>
        <p className="text-lg max-w-3xl mx-auto text-center text-gray-700 dark:text-gray-300">
          Enter your team size to estimate what AG Grid Enterprise would cost. The online list price is
          $999 per developer, or $1,498 per developer with AG Charts.
        </p>
        <p className="text-sm text-center text-gray-500 dark:text-gray-400 mt-3">
          Prices checked against the{" "}
          <a
            href="https://www.ag-grid.com/license-pricing/"
            className="underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            official AG Grid pricing page
          </a>{" "}
          on {LAST_CHECKED}. Always confirm with AG Grid before you buy.
        </p>
      </section>

      <article className="space-y-8 text-gray-700 dark:text-gray-300">
        <section id="calculator">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">
            Calculate your AG Grid license cost
          </h2>
          <AgGridCostCalculator />
        </section>

        <section id="quick-answer">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">Quick answer</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>AG Grid Community is free</strong> under the MIT licence, including commercial use.
              You pay only if you need Enterprise features.
            </li>
            <li>
              <strong>AG Grid Enterprise is $999 per developer</strong> at the online list price. The
              Enterprise Bundle with AG Charts is $1,498 per developer.
            </li>
            <li>
              <strong>Multiply by every front-end developer on the project.</strong> A team of 5 pays
              about $4,995 for Enterprise at list price, before a small volume discount at checkout.
            </li>
            <li>
              <strong>Customer-facing apps and teams over 10 developers have no public price.</strong>{" "}
              AG Grid quotes those through sales.
            </li>
            <li>
              <strong>The licence is perpetual.</strong> The first year of updates and support is
              included, and renewal prices are not published.
            </li>
          </ul>
        </section>

        <section id="team-costs">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">
            AG Grid Enterprise cost by team size
          </h2>
          <p className="mb-4">
            These are list prices for internal applications bought online: developers times the
            per-developer price. Checkout totals can be slightly lower because of a small volume
            discount.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-gray-100 dark:bg-gray-800">
                <tr>
                  <th className={th}>Front-end developers</th>
                  <th className={th}>Enterprise (list price)</th>
                  <th className={th}>Enterprise Bundle (list price)</th>
                  <th className={th}>Simple Table (MIT)</th>
                </tr>
              </thead>
              <tbody>
                {teamRows.map((row) => (
                  <tr key={row.n}>
                    <td className={td}>{row.n}</td>
                    <td className={td}>{usd(row.enterprise)}</td>
                    <td className={td}>{usd(row.bundle)}</td>
                    <td className={td}>$0</td>
                  </tr>
                ))}
                <tr>
                  <td className={td}>More than 10, or customer-facing</td>
                  <td className={td}>Contact AG Grid sales</td>
                  <td className={td}>Contact AG Grid sales</td>
                  <td className={td}>$0</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="what-changes-the-price">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">
            What changes the price
          </h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Which features you need.</strong> Grouping, aggregation, pivoting, tree data,
              master/detail, Excel export and the tool panels are Enterprise features. If Community
              covers your needs, AG Grid costs nothing.
            </li>
            <li>
              <strong>Charts.</strong> Integrated charts built from grid data come with the Enterprise
              Bundle, not with AG Grid Enterprise alone.
            </li>
            <li>
              <strong>Who uses the app.</strong> Online prices apply to internal applications. If
              customers or other external users will use the grid, AG Grid sends you to sales.
            </li>
            <li>
              <strong>Team size.</strong> Online checkout stops at 10 developer licences.
            </li>
            <li>
              <strong>Renewals.</strong> Keeping updates and support after the first year costs extra,
              and the renewal price is not published.
            </li>
          </ul>
          <p className="mt-4">
            For the licence terms behind these numbers, read our{" "}
            <Link href="/blog/ag-grid-pricing-license-breakdown-2026" className={link}>
              AG Grid license pricing breakdown
            </Link>
            . If the cost is the reason you are looking elsewhere, see{" "}
            <Link href="/blog/ag-grid-alternative-for-startups" className={link}>
              AG Grid alternatives when licensing costs are too high
            </Link>{" "}
            and the{" "}
            <Link href="/migrations/from-ag-grid" className={link}>
              migration guide from AG Grid
            </Link>
            .
          </p>
        </section>

        <section id="try-simple-table">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">
            Try a free MIT data grid
          </h2>
          <p className="mb-4">
            Simple Table includes sorting, filtering, editing, grouping, aggregation, pivoting, tree
            data and virtual scrolling under the MIT licence. Paid plans are optional support, not a
            feature unlock. Install the React package, or pick Vue, Angular, Svelte, Solid or vanilla
            TypeScript in the docs.
          </p>
          <InstallCommandBox
            command="npm install @simple-table/react"
            framework="react"
            stackBlitzUrl={getStackBlitzUrl("quick-start", "react")}
            stackBlitzLabel="Try the React quick start in StackBlitz"
            npmUrl={getNpmPackageUrl("@simple-table/react")}
            analyticsLocation="blog_ag_grid_license_cost_calculator"
            className="mb-4"
          />
          <p className="text-sm">
            Other frameworks:{" "}
            <Link href="/docs/installation" className={link}>
              installation docs
            </Link>
            .
          </p>
        </section>

        <section id="faq">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">FAQ</h2>
          {faqs.map((f) => (
            <div key={f.q}>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{f.q}</h3>
              <p className="mb-4">{f.a}</p>
            </div>
          ))}
        </section>
      </article>

      <CallToActionCard
        location="blog_ag_grid_license_cost_calculator"
        title="Grouping, pivoting and tree data with no licence fee"
        description="Simple Table is free under the MIT license with every feature included. Pro is optional support and bug fixes. It never unlocks features."
        primaryButton={{ text: "Get started", href: "/docs/installation" }}
        secondaryButton={{ text: "Book a free call", href: TECHNICAL_STRINGS.links.calendly, external: true }}
      />
    </BlogLayout>
  );
}
