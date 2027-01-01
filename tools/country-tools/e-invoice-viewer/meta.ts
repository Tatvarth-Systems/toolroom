import { FileSearch } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "e-invoice-viewer",
  name: "E-Invoice Viewer",
  seoTitle: "E-Invoice Viewer: Open XRechnung and ZUGFeRD Files",
  description:
    "Open an XRechnung, ZUGFeRD, Factur-X or Peppol invoice as a normal page. Check its sums, save it as PDF and get the attachments. Nothing is uploaded.",
  tagline: "Turn an XML invoice into a page you can read, check and print.",
  category: "country-tools",
  group: "europe",
  audiences: ["small-business", "finance"],
  keywords: [
    "e-invoice viewer",
    "xrechnung viewer",
    "open xrechnung",
    "zugferd viewer",
    "factur-x viewer",
    "xml invoice to pdf",
    "xrechnung to pdf",
    "peppol invoice viewer",
    "ubl invoice viewer",
    "read xml invoice",
    "e-rechnung anzeigen",
  ],
  icon: FileSearch,
  related: [
    "e-invoice-generator",
    "iban-validator",
    "eu-vat-number-validator",
    "invoice-generator",
    "xml-formatter",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "stable",
});
