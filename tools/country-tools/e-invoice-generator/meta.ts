import { FileCode2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "e-invoice-generator",
  name: "XRechnung Generator",
  seoTitle: "Free XRechnung Generator: Make a German E-Invoice",
  description:
    "Fill in a form and download an XRechnung 3.0 file for a German company or public office. VAT, reverse charge, § 19 and Leitweg-ID. No account needed.",
  tagline: "Write an e-invoice for Germany without accounting software.",
  category: "country-tools",
  group: "europe",
  audiences: ["small-business", "finance"],
  keywords: [
    "xrechnung generator",
    "create xrechnung",
    "free xrechnung",
    "e-invoice germany",
    "e-invoice generator",
    "leitweg-id invoice",
    "xrechnung xml",
    "e-rechnung erstellen",
    "xrechnung kleinunternehmer",
    "en 16931 invoice",
    "ubl invoice generator",
  ],
  icon: FileCode2,
  related: [
    "e-invoice-viewer",
    "invoice-generator",
    "eu-vat-number-validator",
    "iban-validator",
    "eu-vat-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "beta",
  country: "DE",
});
