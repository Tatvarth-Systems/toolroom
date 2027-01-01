import { ListOrdered } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "http-status-codes",
  name: "HTTP Status Codes",
  seoTitle: "HTTP Status Codes: Meaning, Causes and How to Fix",
  description:
    "Look up any HTTP status code, from 200 and 301 to 404, 502 and Cloudflare 522. Plain words for what it means, what causes it and what to do about it.",
  tagline: "Find out what a status code means and what to do next.",
  category: "developer",
  group: "web",
  audiences: ["developers"],
  keywords: [
    "http status codes",
    "http error codes",
    "404 meaning",
    "502 bad gateway",
    "403 forbidden",
    "500 internal server error",
    "301 vs 302",
    "429 too many requests",
    "cloudflare 522",
  ],
  icon: ListOrdered,
  related: ["redirect-generator", "curl-builder", "har-viewer", "url-parser"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
