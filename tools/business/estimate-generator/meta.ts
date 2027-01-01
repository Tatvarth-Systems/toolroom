import { ClipboardPen } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "estimate-generator",
  name: "Estimate Generator",
  seoTitle: "Free Estimate Generator for Contractors, PDF",
  description:
    "Write a job estimate with labor, materials, tax and a deposit, and save it as a PDF to sign. Turn it into an invoice when the customer agrees.",
  tagline: "Price a job, get it signed and turn it into an invoice later.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business"],
  keywords: [
    "estimate generator",
    "free estimate template",
    "contractor estimate template",
    "job estimate form",
    "construction estimate pdf",
    "estimate maker",
    "repair estimate",
    "cleaning estimate template",
    "estimate vs quote",
  ],
  icon: ClipboardPen,
  related: [
    "invoice-generator",
    "quotation-generator",
    "freelance-rate-calculator",
    "hourly-to-salary-calculator",
    "margin-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "stable",
});
