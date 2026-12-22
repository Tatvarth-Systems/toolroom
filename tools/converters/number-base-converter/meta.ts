import { Calculator } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "number-base-converter",
  name: "Number Base Converter",
  seoTitle: "Binary, Decimal, Hex and Octal Converter (Base 2–36)",
  description:
    "Convert whole numbers between binary, decimal, hex, octal and any base up to 36. See two's complement and flip single bits. Runs in your browser.",
  tagline:
    "Convert between binary, decimal, hex and octal, and see the bits in memory.",
  category: "converters",
  group: "digital",
  audiences: ["developers", "students"],
  keywords: [
    "number base converter",
    "binary to decimal",
    "decimal to binary",
    "hex to decimal",
    "decimal to hex",
    "octal converter",
    "binary to hex",
    "two's complement calculator",
    "base converter",
  ],
  icon: Calculator,
  related: ["text-to-binary", "unix-timestamp-converter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
