import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site-config";

/** Allows every crawler and points them at the sitemap. */
const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: "*", allow: "/" },
  sitemap: `${siteConfig.url}/sitemap.xml`,
  host: siteConfig.url,
});

export default robots;
