// Do not f***ing add a use client to this file. It will break SEO metadata
import { Analytics } from "../components/Analytics";
import OutboundLinkTracker from "../components/OutboundLinkTracker";
import InstallCopyTracker from "../components/InstallCopyTracker";
import { Nunito } from "next/font/google";
import ClientLayout from "../components/ClientLayout";
import ChunkErrorHandler from "../components/ChunkErrorHandler";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { Metadata } from "next";
import { SEO_STRINGS } from "@/constants/strings/seo";

import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
config.autoAddCss = false;

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SEO_STRINGS.site.url),
  title: {
    template: "%s | " + SEO_STRINGS.site.name,
    default: SEO_STRINGS.site.title,
  },
  description: SEO_STRINGS.site.description,
  keywords: SEO_STRINGS.site.defaultKeywords,
  openGraph: {
    type: "website",
    siteName: SEO_STRINGS.site.name,
    title: SEO_STRINGS.site.title,
    description: SEO_STRINGS.site.description,
    images: [SEO_STRINGS.site.ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_STRINGS.site.title,
    description: SEO_STRINGS.site.description,
    creator: SEO_STRINGS.site.creator,
    images: SEO_STRINGS.site.ogImage.url,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "wDfI5gToAzND3igdc2ZEkhBLERNGjlfMJ_p8a0sXbXU",
  },
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

const themeInitScript = `(function(){try{var t=localStorage.getItem("theme");var dark=t?t==="dark":!window.matchMedia("(prefers-color-scheme: light)").matches;document.documentElement.classList.toggle("dark",dark);}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={nunito.className}>
        <AntdRegistry>
          <ChunkErrorHandler />
          <ClientLayout>{children}</ClientLayout>
          <Analytics />
          <OutboundLinkTracker />
          <InstallCopyTracker />
        </AntdRegistry>
      </body>
    </html>
  );
}
