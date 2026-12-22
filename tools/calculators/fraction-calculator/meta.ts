import { Divide } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "fraction-calculator",
  name: "Fraction Calculator",
  seoTitle: "Fraction Calculator with Steps, Mixed Numbers and Decimals",
  description:
    "Add, subtract, multiply and divide fractions and mixed numbers, simplify them or turn decimals into fractions, with every step. In your browser.",
  tagline:
    "Add, subtract, multiply, divide or simplify fractions, step by step.",
  category: "calculators",
  group: "math",
  audiences: ["students", "educators"],
  keywords: [
    "fraction calculator",
    "adding fractions",
    "subtracting fractions",
    "multiplying fractions",
    "dividing fractions",
    "simplify fractions",
    "mixed number calculator",
    "decimal to fraction",
    "fraction to decimal",
    "improper fraction to mixed number",
  ],
  icon: Divide,
  related: ["ratio-calculator", "hcf-lcm-calculator", "percentage-calculator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
