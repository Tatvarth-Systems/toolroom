import { Table2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pdf-to-excel",
  name: "PDF to Excel",
  seoTitle: "PDF to Excel or CSV: Bank Statements and Tables",
  description:
    "Turn PDF tables and bank statements into Excel or CSV. Adjust the columns on the page, get real numbers and dates, and upload nothing.",
  tagline: "Move statements and tables from a PDF into a spreadsheet.",
  category: "pdf",
  group: "convert",
  audiences: ["finance", "small-business", "data-analysts"],
  keywords: [
    "pdf to excel",
    "bank statement pdf to excel",
    "pdf to csv",
    "extract table from pdf",
    "convert bank statement to excel",
    "pdf table to excel",
    "pdf to xlsx without upload",
  ],
  icon: Table2,
  related: [
    "excel-to-csv",
    "ocr-pdf",
    "pdf-to-text",
    "csv-cleaner",
    "csv-pivot-table",
    "unlock-pdf",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
