import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

import {
  InertWhileDrawerOpen,
  ShellProvider,
} from "@/components/layout/shell-provider";
import { Sidebar } from "@/components/layout/sidebar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/ui/skip-link";
import { shareImagePath } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { themeScript } from "@/lib/theme";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

/** Share image for pages that don't set their own metadata. */
const shareImage = {
  url: shareImagePath("/"),
  width: 1200,
  height: 630,
  alt: `${siteConfig.name}: free tools that run in your browser`,
};

const title = `${siteConfig.name} · ${siteConfig.tagline}`;

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    {
      media: "(prefers-color-scheme: light)",
      color: siteConfig.themeColor.light,
    },
    {
      media: "(prefers-color-scheme: dark)",
      color: siteConfig.themeColor.dark,
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.legalName, url: siteConfig.companyUrl }],
  creator: siteConfig.legalName,
  publisher: siteConfig.legalName,
  formatDetection: { email: false, address: false, telephone: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    type: "website",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: siteConfig.description,
    images: [shareImage],
  },
};

/** Root layout: fonts, theme and the app shell (sidebar, then topbar, page and footer) around every page. */
const RootLayout = ({ children }: LayoutProps<"/">) => {
  return (
    // The theme script adds `.dark` before hydration, so <html>'s class differs from the server's.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <ShellProvider>
          <SkipLink />
          {/* One frame: the sidebar on the left edge, the topbar, page and footer beside it. */}
          <div className="flex flex-1">
            <Sidebar />
            <InertWhileDrawerOpen>
              <div className="flex min-w-0 flex-1 flex-col">
                <SiteHeader />
                <main id="main" className="flex flex-1 flex-col">
                  {children}
                </main>
                <SiteFooter />
              </div>
            </InertWhileDrawerOpen>
          </div>
        </ShellProvider>
      </body>
    </html>
  );
};

export default RootLayout;
