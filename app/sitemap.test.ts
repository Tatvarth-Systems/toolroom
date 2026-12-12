import { describe, expect, it } from "vitest";

import {
  getActiveAudiences,
  getAllGroups,
  getAllTools,
  getCategoryOverview,
  getPlannedTools,
} from "@/catalog";
import { absoluteUrl } from "@/lib/seo";

import sitemap from "./sitemap";

const urls = sitemap().map((entry) => entry.url);

describe("sitemap", () => {
  it("lists every URL once", () => {
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("includes every category and group page, live or coming soon", () => {
    for (const category of getCategoryOverview()) {
      expect(urls).toContain(absoluteUrl(`/categories/${category.slug}`));
    }
    for (const { category, group } of getAllGroups()) {
      expect(urls).toContain(
        absoluteUrl(`/categories/${category.slug}/${group.slug}`),
      );
    }
  });

  it("includes every public tool and role page", () => {
    for (const tool of getAllTools()) {
      expect(urls).toContain(absoluteUrl(`/tools/${tool.slug}`));
    }
    for (const audience of getActiveAudiences()) {
      expect(urls).toContain(absoluteUrl(`/for/${audience.slug}`));
    }
  });

  it("only lists pages that are generated", () => {
    const pages = new Set([
      ...["/", "/tools", "/categories", "/for"],
      ...["/about", "/contact", "/privacy", "/terms"],
      ...getCategoryOverview().map(({ slug }) => `/categories/${slug}`),
      ...getAllGroups().map(
        ({ category, group }) => `/categories/${category.slug}/${group.slug}`,
      ),
      ...getAllTools().map(({ slug }) => `/tools/${slug}`),
      ...getActiveAudiences().map(({ slug }) => `/for/${slug}`),
    ]);
    expect(urls.filter((url) => !pages.has(new URL(url).pathname))).toEqual([]);
  });

  it("never lists planned tools, which have no page yet", () => {
    for (const planned of getPlannedTools()) {
      expect(urls).not.toContain(absoluteUrl(`/tools/${planned.slug}`));
    }
  });

  it("dates every entry with a valid ISO date", () => {
    for (const entry of sitemap()) {
      expect(String(entry.lastModified)).toMatch(/^\d{4}-\d{2}-\d{2}/);
    }
  });
});
