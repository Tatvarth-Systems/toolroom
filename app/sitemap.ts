import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site-config";

// A fixed date rather than `new Date()`: it keeps the sitemap prerendered under
// Cache Components and stops `lastmod` changing on every deploy. Bump it when
// the page content changes.
const HOME_LAST_MODIFIED = "2026-12-12";

/** Lists every public route for search engines; tools are added as they ship. */
const sitemap = (): MetadataRoute.Sitemap => [
  {
    url: siteConfig.url,
    lastModified: HOME_LAST_MODIFIED,
    changeFrequency: "weekly",
    priority: 1,
  },
];

export default sitemap;
