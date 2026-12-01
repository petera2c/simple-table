"use client";
import React from "react";
import { Typography } from "antd";
import NextLink from "next/link";
import ComparisonLayout from "../../ComparisonLayout";
import { SIMPLE_TABLE_INFO, HANDSONTABLE_INFO, getPricingString } from "@/constants/packageInfo";

const { Text, Link } = Typography;

const SimpleTableVsHandsontableContent = () => {
  const introText = (
    <>
      In the world of web-based spreadsheet applications, developers often face the choice between
      comprehensive enterprise solutions and lightweight alternatives. If you're building an
      application that requires Excel-like functionality, you'll likely encounter{" "}
      <Text className="text-lg text-inherit" strong>
        Handsontable
      </Text>
      , a powerful commercial data grid that promises full spreadsheet capabilities. However, many
      developers find themselves questioning whether they need all of Handsontable's enterprise
      features and whether the licensing costs are justified. This is where{" "}
      <Text className="text-lg text-inherit" strong>
        Simple Table
      </Text>{" "}
      presents an interesting alternative. At just{" "}
      <Link
        className="text-[length:inherit]"
        href={SIMPLE_TABLE_INFO.bundlePhobiaUrl}
        target="_blank"
      >
        {SIMPLE_TABLE_INFO.bundleSizeMinGzip} (gzipped, in our React test build)
      </Link>
      , Simple Table offers core spreadsheet-like functionality without the commercial licensing
      requirements or{" "}
      <a
        href={HANDSONTABLE_INFO.bundlePhobiaUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 dark:text-blue-400 hover:underline"
      >
        massive bundle size ({HANDSONTABLE_INFO.bundleSizeMinGzip})
      </a>
      . This comparison explores whether Simple Table can meet your spreadsheet needs without the
      enterprise complexity and cost of Handsontable.
    </>
  );

  const summaryContent = (
    <>
      {/* Use Case Scenarios - Unique to Handsontable comparison */}
      <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
        <Text className="text-lg mb-3 block text-inherit font-semibold">
          📊 When to Choose Handsontable
        </Text>
        <Text className="text-base mb-2 block text-inherit">
          • Building complex financial modeling or accounting applications
        </Text>
        <Text className="text-base mb-2 block text-inherit">
          • Need full Excel formula compatibility and cell reference system
        </Text>
        <Text className="text-base mb-2 block text-inherit">
          • Users expect Excel-like context menus and keyboard shortcuts
        </Text>
        <Text className="text-base mb-4 block text-inherit">
          • Budget allows for {getPricingString(HANDSONTABLE_INFO)} (Standard; Hobby license is
          free for non-commercial use only)
        </Text>

        <Text className="text-lg mb-3 block text-inherit font-semibold">
          ⚡ When to Choose Simple Table
        </Text>
        <Text className="text-base mb-2 block text-inherit">
          • Building data-heavy applications with millions of rows
        </Text>
        <Text className="text-base mb-2 block text-inherit">
          • Need cell editing and basic spreadsheet interactions
        </Text>
        <Text className="text-base mb-2 block text-inherit">
          • Want to keep bundle size minimal (
          <a
            href={HANDSONTABLE_INFO.bundlePhobiaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            {HANDSONTABLE_INFO.bundleSizeMinGzip}
          </a>{" "}
          vs{" "}
          <Link
            className="text-[length:inherit]"
            href={SIMPLE_TABLE_INFO.bundlePhobiaUrl}
            target="_blank"
          >
            {SIMPLE_TABLE_INFO.bundleSizeMinGzip}
          </Link>{" "}
          difference)
        </Text>
        <Text className="text-base mb-4 block text-inherit">
          • Prefer an MIT license (optional Pro support if you want it) over
          per-developer commercial spreadsheet licensing
        </Text>
      </div>

      <Text className="text-lg mb-4 block text-inherit">
        <Text className="text-lg text-inherit" strong>
          Simple Table
        </Text>{" "}
        is a lightweight alternative to Handsontable—free for everyone under the Community
        License—offering essential features like virtualization, cell editing, and column
        management. It's ideal for projects that need basic spreadsheet-like functionality without
        Handsontable's commercial per-developer licensing.
      </Text>
      <Text className="text-lg mb-4 block text-inherit">
        <Text className="text-lg text-inherit" strong>
          Handsontable
        </Text>{" "}
        is a full-featured spreadsheet component with Excel-like capabilities, including advanced
        formulas, cell merging, and comprehensive import/export features. However, these features
        come at the cost of a{" "}
        <a
          href={HANDSONTABLE_INFO.bundlePhobiaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 dark:text-blue-400 hover:underline"
        >
          larger bundle size ({HANDSONTABLE_INFO.bundleSizeMinGzip} gzipped, in our React test build)
        </a>{" "}
        and require a commercial license at {getPricingString(HANDSONTABLE_INFO)} for production
        use.
      </Text>
      <Text className="text-lg block text-inherit mb-4">
        If you need basic spreadsheet functionality with a small footprint,{" "}
        <a
          href="https://www.simple-table.com"
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          try Simple Table
        </a>
        . If you need full Excel-like capabilities and don't mind the commercial license,
        Handsontable might be the better choice.
      </Text>
      <Text className="text-base block text-inherit">
        <strong>Related reading:</strong>{" "}
        <NextLink
          href="/blog/handsontable-pricing-breakdown-2026"
          className="text-blue-600 dark:text-blue-400 hover:underline"
        >
          Handsontable pricing breakdown
        </NextLink>
        {" • "}
        <NextLink href="/benchmarks" className="text-blue-600 dark:text-blue-400 hover:underline">
          Benchmarks
        </NextLink>
        {" • "}
        <NextLink
          href="/case-studies/chartmetric"
          className="text-blue-600 dark:text-blue-400 hover:underline"
        >
          ChartMetric case study
        </NextLink>
      </Text>
    </>
  );

  return (
    <ComparisonLayout
      title="Simple Table vs. Handsontable"
      subtitle="Spreadsheet-style grids: Handsontable vs. Simple Table's multi-framework data grid"
      introText={introText}
      competitorName="Handsontable"
      competitorPackage="handsontable"
      performanceMetrics={{
        competitor: "Handsontable",
        competitorSize: (
          <a
            href={HANDSONTABLE_INFO.bundlePhobiaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            {HANDSONTABLE_INFO.bundleSizeMinGzip} (gzipped, in our React test build)
          </a>
        ),
      }}
      summaryContent={summaryContent}
    />
  );
};

export default SimpleTableVsHandsontableContent;
