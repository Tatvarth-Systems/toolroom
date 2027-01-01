import { SquareCode } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "html-css-js-playground",
  name: "HTML, CSS and JS Playground",
  seoTitle: "HTML, CSS and JavaScript Playground with Live Preview",
  description:
    "Write HTML, CSS and JavaScript and see the page change as you type. Has a console for errors, runs safely in a sandbox and saves one file. No account.",
  tagline:
    "Try out an idea for a web page without a project, an account or an install.",
  category: "developer",
  group: "testers",
  audiences: ["developers", "students", "educators"],
  keywords: [
    "html css js playground",
    "html editor online",
    "online html viewer",
    "live html preview",
    "javascript playground",
    "css playground",
    "run html online",
    "html tester",
    "code playground",
  ],
  icon: SquareCode,
  related: ["html-formatter", "css-minifier", "csp-generator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
