"use client";

import { Button, Tooltip } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import PageWrapper from "@/components/PageWrapper";
import {
  faBox,
  faCode,
  faStar,
} from "@fortawesome/free-solid-svg-icons";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useGitHubStars } from "@/hooks/useGitHubStars";
import { useMinWidth } from "@/hooks/useIsMobile";
import { Suspense, useLayoutEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import InfrastructureExample from "@/examples/infrastructure/InfrastructureExample";
import { useThemeContext } from "@/providers/ThemeProvider";
import IconLibrarySelector from "@/components/IconLibrarySelector";
import ThemeSelector from "@/components/ThemeSelector";
import { IconLibrary, getTableIcons } from "@/utils/getTableIcons";
import type { Theme } from "@simple-table/react";
import { useFramework, FRAMEWORKS, FRAMEWORK_LABELS } from "@/providers/FrameworkProvider";
import { getStackBlitzUrl } from "@/utils/getStackBlitzUrl";
import FrameworkIcon from "@/components/FrameworkIcon";
import { mapWebsiteThemeToTableTheme } from "@/utils/themeMapper";
import { trackCtaClick } from "@/lib/analytics";
import InstallCommandBox from "@/components/InstallCommandBox";
import { FRAMEWORK_INSTALL_COMMANDS } from "@/constants/strings/technical";
import { SIMPLE_TABLE_SIZES } from "@/constants/packageInfo";
import InstallationSection from "@/components/sections/InstallationSection";

// Dynamically import heavy components that are below the fold or conditional.
// `loading` is required with `ssr: true` so Next wraps React.lazy in Suspense;
// without it, HMR/chunk reload can throw "async Client Component".
const CodeBlock = dynamic(() => import("@/components/CodeBlock"), { ssr: false });
const FeaturesSection = dynamic(() => import("@/components/sections/FeaturesSection"), {
  ssr: true,
  loading: () => null,
});
const ProductionSection = dynamic(() => import("@/components/sections/ProductionSection"), {
  ssr: true,
  loading: () => null,
});
const FAQSection = dynamic(() => import("@/components/sections/FAQSection"), {
  ssr: true,
  loading: () => null,
});
const ComparisonsSection = dynamic(() => import("@/components/sections/ComparisonsSection"), {
  ssr: true,
  loading: () => null,
});
const BookACallSection = dynamic(() => import("@/components/sections/BookACallSection"), {
  ssr: true,
  loading: () => null,
});
const CaseStudySection = dynamic(() => import("@/components/sections/CaseStudySection"), {
  ssr: true,
  loading: () => null,
});

const HERO_HEADLINE = "Full data grid. MIT license. No license key.";
const HERO_SUBHEAD =
  "A data grid for React, Vue, Angular, Svelte, Solid, and vanilla JS. Sorting, pinning, grouping, and editing are included.";
const HERO_PROOF = "No license key. Commercial use included.";

const FRAMEWORK_BUNDLE_SIZE = {
  react: SIMPLE_TABLE_SIZES.react,
  vue: SIMPLE_TABLE_SIZES.vue,
  angular: SIMPLE_TABLE_SIZES.angular,
  svelte: SIMPLE_TABLE_SIZES.svelte,
  solid: SIMPLE_TABLE_SIZES.solid,
  vanilla: SIMPLE_TABLE_SIZES.core,
} as const;

export default function HomeContent() {
  const router = useRouter();
  const { theme } = useThemeContext();
  const { stars } = useGitHubStars("petera2c", "simple-table");
  const [iconLibrary, setIconLibrary] = useState<IconLibrary>("default");
  const [selectedTheme, setSelectedTheme] = useState<Theme>();
  const [isCodeVisible, setIsCodeVisible] = useState(false);
  const { framework, setFramework } = useFramework();
  const installCommand = FRAMEWORK_INSTALL_COMMANDS[framework].npm;
  const bundleSize = FRAMEWORK_BUNDLE_SIZE[framework];
  const heroMetrics = [
    {
      value: "$0",
      label: "Library, MIT license",
    },
    {
      value: bundleSize,
      label: "Gzipped JS in our test build",
    },
  ];
  const tableIcons = getTableIcons(iconLibrary);
  const isDesktopHero = useMinWidth(1024);
  const [heroReady, setHeroReady] = useState(false);
  useLayoutEffect(() => {
    setHeroReady(true);
  }, []);

  // Map theme: if user selected a theme, use it; otherwise use modern version of website theme
  const tableTheme = selectedTheme ? selectedTheme : mapWebsiteThemeToTableTheme(theme);

  const handleQuickStartClick = () => {
    trackCtaClick({
      cta_id: "homepage_docs",
      cta_text: "Quick Start",
      destination: "/docs/quick-start",
      location: "homepage_hero",
    });
  };

  const handleDocumentationClick = () => {
    trackCtaClick({
      cta_id: "homepage_docs",
      cta_text: "View Full Documentation",
      destination: "/docs/quick-start",
      location: "homepage_features",
    });
    router.push("/docs/quick-start");
  };

  return (
    <PageWrapper>

      {/* ========== Mobile / tablet (< lg): original homepage hero ========== */}
      <div className="lg:hidden site-shell pb-12 pt-[6dvh]">
        <section className="relative pb-12">
          <motion.div
            className="relative z-10 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <motion.div
              className="flex justify-center mb-6"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Button
                href="https://github.com/petera2c/simple-table"
                target="_blank"
                rel="noopener noreferrer"
                icon={<FontAwesomeIcon icon={faGithub} />}
                className="rounded-full px-2 py-3"
                size="small"
              >
                <span className="font-medium">Star us!</span>
                <FontAwesomeIcon icon={faStar} />
                <span className="text-sm font-semibold">{stars || ""}</span>
              </Button>
            </motion.div>

            <motion.h1
              className="text-3xl md:text-5xl font-bold text-ink mb-4"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
            >
              {HERO_HEADLINE}
            </motion.h1>

            <motion.p
              className="text-lg md:text-xl text-muted mb-8 max-w-3xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              {HERO_SUBHEAD}
            </motion.p>

            <motion.div
              className="flex flex-col items-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
            >
              <InstallCommandBox
                command={installCommand}
                framework={framework}
                analyticsLocation="homepage_hero"
                className="w-full max-w-xl"
              />
              <Link
                href="/docs/quick-start"
                onClick={handleQuickStartClick}
                className="text-sm font-medium text-accent hover:underline"
              >
                Quick Start
              </Link>
              <p className="text-sm text-muted">{HERO_PROOF}</p>
            </motion.div>
          </motion.div>
        </section>

        <div className="mb-4 flex justify-between items-center flex-wrap gap-4">
          <motion.div
            className="flex items-center gap-2 flex-wrap"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <Tooltip title={isCodeVisible ? "Show preview" : "Show code"}>
              <Button
                className="min-w-[120px]"
                icon={<FontAwesomeIcon icon={faCode} />}
                onClick={() => setIsCodeVisible(!isCodeVisible)}
              >
                {isCodeVisible ? "Preview" : "Code"}
              </Button>
            </Tooltip>
            <Tooltip title="Open in StackBlitz">
              <Button
                href={getStackBlitzUrl("infrastructure", framework)}
                icon={<FontAwesomeIcon icon={faBox} />}
                target="_blank"
              >
                StackBlitz
              </Button>
            </Tooltip>
          </motion.div>
          <div className="hidden md:flex items-center gap-4 flex-wrap">
            <motion.div
              className="flex items-center gap-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <span className="text-sm text-muted">Theme:</span>
              <ThemeSelector currentTheme={selectedTheme} setCurrentTheme={setSelectedTheme} />
            </motion.div>
            <motion.div
              className="flex items-center gap-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.25 }}
            >
              <span className="text-sm text-muted">Icons:</span>
              <IconLibrarySelector currentIconLibrary={iconLibrary} onChange={setIconLibrary} />
            </motion.div>
          </div>
        </div>

        <motion.section
          className="mb-16 rounded-lg border border-line overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          {isCodeVisible ? (
            <CodeBlock demoId="infrastructure" />
          ) : (
            <div className="h-[60dvh]">
              <Suspense fallback={<div className="h-full" aria-hidden />}>
                {heroReady && !isDesktopHero && (
                  <InfrastructureExample
                    key={iconLibrary}
                    theme={tableTheme}
                    icons={tableIcons}
                    hideNameColumn
                  />
                )}
              </Suspense>
            </div>
          )}
        </motion.section>

        <motion.div
          className="flex justify-center gap-2 flex-wrap mb-16"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          {FRAMEWORKS.map((fw) => (
            <button
              key={fw}
              onClick={() => setFramework(fw)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                framework === fw
                  ? "bg-accent text-white border border-accent"
                  : "bg-surface text-muted border border-line hover:text-ink"
              }`}
            >
              <FrameworkIcon framework={fw} size={16} />
              {FRAMEWORK_LABELS[fw]}
            </button>
          ))}
        </motion.div>
      </div>

      {/* ========== Desktop (lg+): new split hero ========== */}
      <div className="hidden lg:block">
        <div className="relative site-shell pt-6">
          <section className="relative mb-16 min-h-[calc(100dvh-6.5rem)] flex flex-col pb-2">
            <div className="grid grid-cols-[minmax(20rem,2fr)_minmax(0,3fr)] gap-12 xl:gap-14 flex-1 items-center py-6">
              <motion.div
                className="flex flex-col justify-center text-left -mt-10"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <motion.h1
                  className="text-3xl xl:text-4xl 2xl:text-5xl font-bold text-ink leading-[1.12] 2xl:leading-[1.1] tracking-tight mb-6"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.05 }}
                >
                  {HERO_HEADLINE}
                </motion.h1>

                <motion.p
                  className="text-base 2xl:text-lg text-muted leading-[1.65] 2xl:leading-[1.7] mb-8 max-w-md 2xl:max-w-lg"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                >
                  {HERO_SUBHEAD}
                </motion.p>

                <motion.div
                  className="flex flex-col gap-3 max-w-md 2xl:max-w-lg"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.15 }}
                >
                  <InstallCommandBox
                    command={installCommand}
                    framework={framework}
                    analyticsLocation="homepage_hero"
                  />
                  <Link
                    href="/docs/quick-start"
                    onClick={handleQuickStartClick}
                    className="text-sm font-medium text-accent hover:underline"
                  >
                    Quick Start
                  </Link>
                  <p className="text-sm text-muted">{HERO_PROOF}</p>
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                <div className="rounded-lg overflow-hidden border border-line bg-surface">
                  <Suspense fallback={<div className="h-full" aria-hidden />}>
                    {heroReady && isDesktopHero && (
                      <InfrastructureExample
                        theme={tableTheme}
                        icons={tableIcons}
                        height="60vh"
                        hideNameColumn
                      />
                    )}
                  </Suspense>
                </div>
              </motion.div>
            </div>

            <motion.div
              className="mt-auto pt-6 border-t border-line grid grid-cols-[minmax(20rem,2fr)_minmax(0,3fr)] gap-12 items-end"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <div className="grid grid-cols-2 gap-8">
                {heroMetrics.map((metric) => (
                  <div key={metric.value}>
                    <div className="text-3xl xl:text-4xl font-bold text-ink tracking-tight whitespace-nowrap">
                      {metric.value}
                    </div>
                    <div className="mt-1.5 text-xs font-medium text-muted">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="justify-self-end">
                <div className="text-[11px] font-medium text-muted mb-3">
                  In production at
                </div>
                <Link
                  href="/case-studies/chartmetric"
                  className="inline-flex items-center hover:opacity-80 transition-opacity"
                >
                  <span className="relative h-10 w-40">
                    <Image
                      src="/images/trusted-by/chart-metric.svg"
                      alt="ChartMetric"
                      fill
                      className="object-contain object-left dark:hidden"
                      sizes="160px"
                    />
                    <Image
                      src="/images/trusted-by/chart-metric-dark.svg"
                      alt="ChartMetric"
                      fill
                      className="object-contain object-left hidden dark:block"
                      sizes="160px"
                    />
                  </span>
                </Link>
              </div>
            </motion.div>
          </section>
        </div>
      </div>

      {/* Shared below-hero content (single mount) */}
      <div className="relative site-shell pb-12">
        <InstallationSection />

        <CaseStudySection />

        <FeaturesSection />

        <motion.section
          className="mb-16 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h3 className="text-2xl font-bold text-ink mb-4">
            Explore Every Feature
          </h3>
          <Button
            type="primary"
            size="large"
            onClick={handleDocumentationClick}
          >
            View Full Documentation
          </Button>
        </motion.section>

        <ProductionSection />
        <ComparisonsSection />
        <BookACallSection />
        <FAQSection />
      </div>
    </PageWrapper>
  );
}
