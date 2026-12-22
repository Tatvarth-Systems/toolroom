import { GitBranch } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gitignore-generator",
  name: ".gitignore Generator",
  seoTitle: ".gitignore Generator and Tester",
  description:
    "Build a .gitignore for Node.js, Python, Java and more, without duplicate rules. Then test any path to see whether Git ignores it, and which rule decides.",
  tagline: "Make a .gitignore and check that it does what you expect.",
  category: "developer",
  group: "devops",
  audiences: ["developers"],
  keywords: [
    "gitignore generator",
    "gitignore tester",
    "gitignore checker",
    "gitignore node",
    "gitignore python",
    "gitignore template",
    "gitignore not working",
    "create gitignore",
    "git ignore folder",
  ],
  icon: GitBranch,
  related: ["env-file-compare", "diff-checker", "secret-redactor"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
