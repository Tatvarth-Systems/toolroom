import { PanelsTopLeft } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "open-graph-preview",
  name: "Open Graph Preview",
  seoTitle: "Open Graph Preview: Check and Write Link Share Tags",
  description:
    "See how a page looks when its link is shared, find missing og tags and copy corrected ones. Works for drafts and pages behind a login. Nothing uploaded.",
  tagline: "See how a shared link will look, and get the tags for it.",
  category: "social",
  group: "previews",
  audiences: ["developers", "marketers", "writers"],
  keywords: [
    "open graph preview",
    "og tag checker",
    "open graph generator",
    "social share preview",
    "link preview checker",
    "og image preview",
    "meta tag generator social",
    "twitter card preview",
    "facebook link preview",
  ],
  icon: PanelsTopLeft,
  related: [
    "google-snippet-preview",
    "share-link-generator",
    "html-formatter",
    "social-image-size-guide",
    "og-image-maker",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
