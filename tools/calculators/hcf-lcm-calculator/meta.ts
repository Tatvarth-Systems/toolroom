import { Combine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "hcf-lcm-calculator",
  name: "HCF and LCM Calculator",
  seoTitle: "HCF and LCM Calculator with Steps and Prime Factors",
  description:
    "Find the HCF (GCD) and LCM of two or more numbers, with prime factors and the full working. Handles up to 20 numbers, right in your browser.",
  tagline: "Find the HCF and LCM of up to 20 numbers, with prime factors.",
  category: "calculators",
  group: "math",
  audiences: ["students", "educators"],
  keywords: [
    "hcf and lcm calculator",
    "lcm calculator",
    "hcf calculator",
    "gcd calculator",
    "prime factorization calculator",
    "lcm of 3 numbers",
    "greatest common divisor",
    "highest common factor",
    "is it a prime number",
  ],
  icon: Combine,
  related: ["fraction-calculator", "ratio-calculator", "scientific-calculator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
