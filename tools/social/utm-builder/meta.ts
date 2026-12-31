import { Tags } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "utm-builder",
  name: "UTM Builder",
  seoTitle: "UTM Builder: Tag Many Links and See the GA4 Channel",
  description:
    "Build UTM links for many pages and places at once. See the Google Analytics channel each one lands in, keep names tidy and save a CSV. No sign-up.",
  tagline:
    "Tag links for every place you post, and see where Analytics files them.",
  category: "social",
  group: "links",
  audiences: ["marketers", "small-business", "data-analysts"],
  keywords: [
    "utm builder",
    "utm link generator",
    "campaign url builder",
    "utm generator bulk",
    "google analytics url builder",
    "utm parameters",
    "utm_source utm_medium",
    "ga4 channel checker",
    "tracking link builder",
  ],
  icon: Tags,
  related: [
    "tracking-link-cleaner",
    "url-parser",
    "qr-code-generator",
    "share-link-generator",
    "search-console-analyzer",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-30",
  status: "stable",
});
