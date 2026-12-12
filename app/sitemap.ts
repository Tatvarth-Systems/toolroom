import type { MetadataRoute } from "next";

import {
  getActiveAudiences,
  getActiveCategories,
  getAllTools,
  getToolsByAudience,
  getToolsByCategory,
  latestUpdate,
} from "@/catalog";
import { absoluteUrl } from "@/lib/seo";

// Pages without tool data change rarely; bump this when their content changes.
const STATIC_PAGES_UPDATED = "2026-12-12";

/** Lists every public page for search engines, dated by the tools they show. */
const sitemap = (): MetadataRoute.Sitemap => {
  const tools = getAllTools();
  const siteUpdated = latestUpdate(tools) ?? STATIC_PAGES_UPDATED;

  /** Builds one sitemap entry. */
  const entry = (
    path: string,
    lastModified: string,
    priority: number,
  ): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(path),
    lastModified,
    priority,
  });

  return [
    entry("/", siteUpdated, 1),
    entry("/tools", siteUpdated, 0.9),
    entry("/categories", siteUpdated, 0.6),
    entry("/for", siteUpdated, 0.5),
    ...getActiveCategories().map((category) =>
      entry(
        `/categories/${category.slug}`,
        latestUpdate(getToolsByCategory(category.slug)) ?? siteUpdated,
        0.8,
      ),
    ),
    ...getActiveAudiences().map((audience) =>
      entry(
        `/for/${audience.slug}`,
        latestUpdate(getToolsByAudience(audience.slug)) ?? siteUpdated,
        0.6,
      ),
    ),
    ...tools.map((tool) => entry(`/tools/${tool.slug}`, tool.updatedAt, 0.8)),
    ...["/about", "/contact", "/privacy", "/terms"].map((path) =>
      entry(path, STATIC_PAGES_UPDATED, 0.3),
    ),
  ];
};

export default sitemap;
