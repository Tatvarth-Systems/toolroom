import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site-config";

/** Allows every crawler, search and AI alike, and points them at the sitemap. */
const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: "*", allow: "/" },
  sitemap: `${siteConfig.url}/sitemap.xml`,
});

export default robots;
