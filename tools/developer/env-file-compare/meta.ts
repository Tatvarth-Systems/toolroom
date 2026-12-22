import { FileDiff } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "env-file-compare",
  name: "Env File Compare",
  seoTitle: "Compare .env Files and Create .env.example",
  description:
    "Compare two .env files to find missing, extra and different variables, with values hidden. Also makes a clean .env.example. Nothing leaves your browser.",
  tagline: "Find the variable that is missing in production before it breaks.",
  category: "developer",
  group: "devops",
  audiences: ["developers"],
  keywords: [
    "compare env files",
    "env file diff",
    "env.example generator",
    "dotenv compare",
    "missing environment variables",
    "dotenv checker",
    "env file validator",
    "environment variables diff",
  ],
  icon: FileDiff,
  related: ["diff-checker", "secret-redactor", "gitignore-generator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
