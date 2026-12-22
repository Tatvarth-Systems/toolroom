import { ShieldCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csp-generator",
  name: "CSP Generator",
  seoTitle: "CSP Generator and Checker: Content Security Policy",
  description:
    "Build a Content Security Policy or check the one you have. Finds weak rules, adds common services and writes it for nginx, Apache, Next.js and more.",
  tagline:
    "Write a security policy for your website and see where it is too weak.",
  category: "developer",
  group: "web",
  audiences: ["developers"],
  keywords: [
    "csp generator",
    "content security policy generator",
    "csp checker",
    "csp evaluator",
    "content security policy",
    "csp header",
    "csp nginx",
    "frame-ancestors",
    "unsafe-inline",
  ],
  icon: ShieldCheck,
  related: ["html-css-js-playground", "hash-generator", "http-status-codes"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
