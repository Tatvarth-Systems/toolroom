import { Replace } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "curl-converter",
  name: "cURL Converter",
  seoTitle: "cURL Converter: Turn cURL into fetch, Python, Go and PHP",
  description:
    "Paste a cURL command and get code for fetch, Node.js, Axios, Python Requests, Go or PHP. Warns you about tokens in it. Nothing you paste is uploaded.",
  tagline: "Turn a cURL command from the docs or your browser into code.",
  category: "developer",
  group: "web",
  audiences: ["developers"],
  keywords: [
    "curl converter",
    "curl to python",
    "curl to fetch",
    "curl to javascript",
    "curl to axios",
    "convert curl to code",
    "curl to go",
    "curl to php",
    "curl to node",
  ],
  icon: Replace,
  related: ["curl-builder", "har-viewer", "json-to-typescript"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
