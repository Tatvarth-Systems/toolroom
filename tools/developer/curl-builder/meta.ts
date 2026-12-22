import { SquareTerminal } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "curl-builder",
  name: "cURL Builder",
  seoTitle: "cURL Builder: Write a cURL Command from a Simple Form",
  description:
    "Fill in the address, headers, login and data to get a cURL command for Bash, PowerShell or the Windows Command Prompt, with the quoting done for you.",
  tagline: "Build a cURL command without remembering a single option.",
  category: "developer",
  group: "web",
  audiences: ["developers"],
  keywords: [
    "curl builder",
    "curl command generator",
    "curl post json",
    "curl with headers",
    "curl bearer token",
    "curl basic auth",
    "curl windows",
    "curl powershell",
    "curl upload file",
  ],
  icon: SquareTerminal,
  related: ["curl-converter", "http-status-codes", "json-formatter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
