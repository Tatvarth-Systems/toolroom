import { ListChecks } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "result-rounding-and-limit-checker",
  name: "Result Rounding and Limit Checker",
  seoTitle: "Round Test Results and Check Limits: USP, IS 2, ASTM E29",
  description:
    "Round lab results the way your standard asks and compare them with the specification. Pass or fail, with a guard band for uncertainty if you need it.",
  tagline: "Round to the specification, then see pass or fail.",
  category: "chemistry",
  group: "lab-quality",
  audiences: ["lab-teams"],
  keywords: [
    "rounding rules usp",
    "is 2 rounding off numerical values",
    "astm e29 rounding",
    "pass fail specification checker",
    "decision rule iso 17025",
    "guard band calculator",
    "statement of conformity uncertainty",
    "round half to even calculator",
    "out of specification rounding",
  ],
  icon: ListChecks,
  related: [
    "measurement-uncertainty-calculator",
    "replicate-results-checker",
    "titration-calculator",
    "concentration-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
