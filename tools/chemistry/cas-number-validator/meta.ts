import { ScanSearch } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "cas-number-validator",
  name: "CAS Number Validator",
  seoTitle: "CAS Number Validator: Check Digit for One or a Whole List",
  description:
    "Check CAS Registry Numbers for typing mistakes. Paste one number or a list of thousands from Excel, and see the right check digit and doubles.",
  tagline: "Find mistyped CAS numbers in lists of up to 5,000.",
  category: "chemistry",
  group: "safety-and-labels",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "cas number check digit",
    "cas number checker",
    "validate cas number",
    "cas registry number format",
    "cas number verification",
    "cas number excel check",
    "bulk cas number check",
    "is this cas number valid",
  ],
  icon: ScanSearch,
  related: [
    "ghs-label-maker",
    "molar-mass-calculator",
    "chemical-storage-compatibility-checker",
    "smiles-viewer",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
