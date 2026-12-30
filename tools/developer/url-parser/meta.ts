import { Link } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "url-parser",
  name: "URL Parser",
  seoTitle: "URL Parser: Split, Edit and Clean Up Any Link",
  description:
    "Split a link into domain, path and query parameters, edit each value and remove tracking such as utm_source and gclid. The link never leaves your browser.",
  tagline:
    "See what a long link contains, change any part and drop the tracking.",
  category: "developer",
  group: "web",
  audiences: ["developers", "marketers"],
  keywords: [
    "url parser",
    "query string parser",
    "parse url",
    "url decoder",
    "remove utm parameters",
    "url parameters",
    "tracking parameter remover",
    "split url",
    "query string to json",
  ],
  icon: Link,
  related: ["utm-builder", "url-encoder", "curl-builder", "http-status-codes"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-24",
  status: "stable",
});
