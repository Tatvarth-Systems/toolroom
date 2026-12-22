import { Tags } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "semver-calculator",
  name: "SemVer Calculator",
  seoTitle: "SemVer Calculator: Test npm Ranges and Bump Versions",
  description:
    "Find out which versions ^1.2.3 or ~1.2.3 allows, compare two versions and get the next patch, minor or major number. Uses the same rules as npm.",
  tagline:
    "See which versions a range allows and what the next version number should be.",
  category: "developer",
  group: "testers",
  audiences: ["developers"],
  keywords: [
    "semver calculator",
    "semver checker",
    "npm version range",
    "semantic versioning",
    "caret vs tilde",
    "semver range",
    "package.json version",
    "version compare",
    "next version number",
  ],
  icon: Tags,
  related: ["cron-expression-parser", "diff-checker", "json-formatter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
