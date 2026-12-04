type GtagWindow = Window & {
  gtag?: (...args: unknown[]) => void;
  dataLayer?: Record<string, unknown>[];
};

const CHECKOUT_STARTED_KEY = "st_checkout_started";
const PURCHASE_TRACKED_PREFIX = "st_purchase_tracked_";

function getAnalyticsWindow(): GtagWindow | null {
  if (typeof window === "undefined") return null;
  return window as GtagWindow;
}

/**
 * Fire a GA4 event. Safe no-op on the server. Uses window.gtag when it has loaded. The GA
 * script loads lazily, so before that this queues the call on dataLayer in the same
 * `arguments` shape gtag.js expects, and it is sent as soon as gtag.js finishes loading.
 */
export function trackEvent(eventName: string, params: Record<string, unknown> = {}): void {
  const w = getAnalyticsWindow();
  if (!w) return;

  // Drop undefined params so GA4 never receives the literal string "undefined".
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") cleaned[key] = value;
  }

  try {
    if (typeof w.gtag === "function") {
      w.gtag("event", eventName, cleaned);
      return;
    }
    w.dataLayer = w.dataLayer || [];
    // gtag.js only reads `arguments` objects from dataLayer, not plain objects.
    (function queue(..._args: unknown[]) {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments as unknown as Record<string, unknown>);
    })("event", eventName, cleaned);
  } catch {
    // Analytics must never break the page.
  }
}

/**
 * Fires when the user picks a stack in the site header.
 * Pair with Google Search Console (queries landing on /frameworks/* and framework blogs)
 * to prioritize Svelte vs Solid vs vanilla depth.
 */
export function trackFrameworkSelection(framework: string): void {
  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new CustomEvent("simple-table:framework-change", { detail: { framework } })
  );

  trackEvent("framework_selector_change", { framework });
}

export function trackCtaClick(params: {
  cta_id: string;
  cta_text: string;
  destination: string;
  location: string;
}): void {
  trackEvent("cta_click", params);
}

/** Primary conversion: user opens a Calendly booking link. */
export function trackBookACall(params: {
  cta_id: string;
  cta_text: string;
  location: string;
  destination: string;
}): void {
  trackEvent("book_a_call", params);
}

export function trackViewPricing(entryPoint: string = "pricing_page"): void {
  // Use entry_point — GA4 treats `source` as a reserved campaign attribution field.
  trackEvent("view_pricing", { entry_point: entryPoint });
}

export function trackBeginCheckout(params: {
  plan: "pro" | "enterprise";
  billing: "monthly" | "annual";
}): void {
  try {
    sessionStorage.setItem(
      CHECKOUT_STARTED_KEY,
      JSON.stringify({ plan: params.plan, billing: params.billing, at: Date.now() })
    );
  } catch {
    // Private mode / blocked storage — purchase gating may skip; still track begin.
  }

  trackEvent("begin_checkout", {
    currency: "USD",
    item_name: params.plan,
    billing: params.billing,
    plan: params.plan,
  });
}

export function trackContactSubmit(entryPoint: string = "contact_modal"): void {
  // Use entry_point — GA4 treats `source` as a reserved campaign attribution field.
  trackEvent("contact_submit", { entry_point: entryPoint });
}

/** Primary conversion: license quote form submitted successfully. */
export function trackLicenseQuoteSubmit(params: {
  plan_interest?: string;
  replacing_ag_grid?: boolean;
} = {}): void {
  trackEvent("license_quote_submit", {
    entry_point: "license_quote",
    ...params,
  });
}

/** Current path for the `location` param. Empty string on the server. */
export function getPageLocation(): string {
  if (typeof window === "undefined") return "";
  return window.location.pathname;
}

const INSTALL_COMMAND_PATTERN = /^(npm (install|i)|yarn (add|install)|pnpm (add|install|i)|bun (add|install))\b/i;

/** First line of a snippet that is an install command (skips blank lines, # comments, "$ " prompts). */
export function findInstallLine(code: string): string | null {
  for (const raw of code.split("\n")) {
    const line = raw.trim().replace(/^\$\s+/, "");
    if (!line || line.startsWith("#")) continue;
    if (INSTALL_COMMAND_PATTERN.test(line)) return line;
  }
  return null;
}

/** "npm" | "yarn" | "pnpm" | "bun" when the snippet contains an install command, else null. */
export function detectPackageManager(code: string): string | null {
  const line = findInstallLine(code);
  if (!line) return null;
  return line.split(" ")[0].toLowerCase();
}

/** Packages named in an install command, for example "@simple-table/react". */
export function parseInstallPackages(code: string): string {
  const line = findInstallLine(code) ?? code.trim().split("\n")[0] ?? "";
  return line
    .split(/\s+/)
    .slice(2)
    .filter((token) => token && !token.startsWith("-"))
    .join(" ");
}

const PACKAGE_FRAMEWORK: Record<string, string> = {
  "@simple-table/react": "react",
  "@simple-table/vue": "vue",
  "@simple-table/angular": "angular",
  "@simple-table/svelte": "svelte",
  "@simple-table/solid": "solid",
  "simple-table-core": "vanilla",
};

/** Framework implied by the Simple Table package in an install command, if any. */
export function inferFrameworkFromPackages(packages: string): string | undefined {
  for (const token of packages.split(/\s+/)) {
    // Drop a version or tag suffix: "@simple-table/react@4.3.4" -> "@simple-table/react".
    const name = token.replace(/(.)@[^/]*$/, "$1");
    const framework = PACKAGE_FRAMEWORK[name];
    if (framework) return framework;
  }
  return undefined;
}

/**
 * An install command was copied, by a copy button or by selecting the text and copying it.
 * `framework` and `package` are registered GA4 custom dimensions, so both are always derived
 * from the command when the caller does not know them.
 */
export function trackCopyInstallCommand(params: {
  package_manager: string;
  framework?: string;
  code_preview?: string;
  location?: string;
}): void {
  const packages = params.code_preview ? parseInstallPackages(params.code_preview) : undefined;
  trackEvent("copy_install_command", {
    package_manager: params.package_manager,
    framework: params.framework ?? (packages ? inferFrameworkFromPackages(packages) : undefined),
    package: packages,
    location: params.location ?? getPageLocation(),
    code_preview: params.code_preview?.slice(0, 80),
  });
}

/** Someone copied a code example (docs snippet, live demo source, blog example). */
export function trackCopyExampleCode(params: {
  framework?: string;
  demo_id?: string;
  language?: string;
  line_count?: number;
  location?: string;
}): void {
  trackEvent("copy_example_code", {
    framework: params.framework,
    demo_id: params.demo_id,
    language: params.language,
    line_count: params.line_count,
    location: params.location ?? getPageLocation(),
  });
}

export type OutboundTarget = "github" | "npm" | "stackblitz";

/** Classifies a link as a GitHub, npm, or StackBlitz destination. Returns null for anything else. */
export function classifyOutboundUrl(
  href: string,
): { target: OutboundTarget; package?: string; demo?: string } | null {
  let url: URL;
  try {
    url = new URL(href, "https://www.simple-table.com");
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, "");
  if (host === "github.com") {
    return { target: "github" };
  }
  if (host === "npmjs.com" || host === "npmjs.org") {
    const match = url.pathname.match(/^\/package\/((@[^/]+\/)?[^/]+)/);
    return { target: "npm", package: match ? decodeURIComponent(match[1]) : undefined };
  }
  if (host === "stackblitz.com") {
    // https://stackblitz.com/github/<owner>/<repo>/tree/stackblitz-examples/<framework>/<demo>
    const match = url.pathname.match(/\/tree\/stackblitz-examples\/([^/]+)\/([^/?#]+)/);
    return match ? { target: "stackblitz", demo: `${match[1]}/${match[2]}` } : { target: "stackblitz" };
  }
  return null;
}

const OUTBOUND_EVENT_NAMES: Record<OutboundTarget, string> = {
  github: "github_click",
  npm: "npm_click",
  stackblitz: "stackblitz_click",
};

/**
 * Outbound click to GitHub, npm, or StackBlitz. Sends one generic `outbound_click`
 * (with `destination`) for a single key event, plus the per-destination event
 * (`github_click`, `npm_click`, `stackblitz_click`) so older reports keep working.
 */
export function trackOutboundClick(params: {
  target: OutboundTarget;
  link_url: string;
  link_text?: string;
  location?: string;
  package?: string;
  demo?: string;
}): void {
  const eventParams = {
    destination: params.target,
    link_url: params.link_url,
    link_text: params.link_text?.slice(0, 80),
    location: params.location ?? getPageLocation(),
    package: params.package,
    demo: params.demo,
  };
  trackEvent("outbound_click", eventParams);
  trackEvent(OUTBOUND_EVENT_NAMES[params.target], eventParams);
}

/** Reader reached the end of the Quick Start page. */
export function trackQuickStartComplete(params: { framework: string }): void {
  trackEvent("quick_start_complete", {
    framework: params.framework,
    location: "quick_start",
  });
}

/** Reader clicked the next step at the bottom of the Quick Start page. */
export function trackQuickStartNextStep(params: {
  framework?: string;
  destination: string;
}): void {
  trackEvent("quick_start_next_step", {
    framework: params.framework,
    destination: params.destination,
    location: "quick_start",
  });
}

/** Any plan button on /pricing (free install, Pro checkout, contact, book a call). */
export function trackPricingCtaClick(params: {
  plan: "free" | "pro" | "enterprise" | "unsure";
  cta_id: string;
  cta_text: string;
  destination: string;
}): void {
  trackEvent("pricing_cta_click", {
    plan: params.plan,
    cta_id: params.cta_id,
    cta_text: params.cta_text,
    destination: params.destination,
    location: "pricing_page",
  });
}

/** Unified install + data + style prompt (hero, quick start, installation). */
export function trackCopyAiSetupPrompt(params: {
  framework: string;
  location: string;
}): void {
  trackEvent("copy_ai_setup_prompt", {
    framework: params.framework,
    location: params.location,
  });
}

export function trackCopyAiThemePrompt(params: {
  framework: string;
  location: string;
  has_theme_css: boolean;
}): void {
  trackEvent("copy_ai_theme_prompt", {
    framework: params.framework,
    location: params.location,
    has_theme_css: params.has_theme_css,
  });
}

/**
 * Fired on /checkout/success only after a real checkout was started in this
 * browser (sessionStorage flag from trackBeginCheckout). Skips test visits to
 * the success URL and React Strict Mode double-mounts.
 */
export function trackPurchaseComplete(params: {
  plan?: string;
  billing?: string;
  session_id?: string | null;
} = {}): boolean {
  if (typeof window === "undefined") return false;

  let started: { plan?: string; billing?: string } | null = null;
  try {
    const raw = sessionStorage.getItem(CHECKOUT_STARTED_KEY);
    if (raw) {
      started = JSON.parse(raw) as { plan?: string; billing?: string };
    }
  } catch {
    started = null;
  }

  // Require either a Stripe session id or a prior begin_checkout in this tab.
  if (!params.session_id && !started) {
    return false;
  }

  const plan = params.plan ?? started?.plan;
  const billing = params.billing ?? started?.billing;
  const dedupeKey = `${PURCHASE_TRACKED_PREFIX}${params.session_id ?? `${plan ?? "unknown"}_${billing ?? "unknown"}`}`;

  try {
    if (sessionStorage.getItem(dedupeKey)) {
      return false;
    }
    sessionStorage.setItem(dedupeKey, "1");
    sessionStorage.removeItem(CHECKOUT_STARTED_KEY);
  } catch {
    // If storage fails, still fire once this call — caller should mount once.
  }

  trackEvent("purchase", {
    currency: "USD",
    transaction_id: params.session_id
      ? `stripe_${params.session_id}`
      : `stripe_${Date.now()}`,
    plan,
    billing,
  });
  return true;
}
