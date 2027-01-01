import { FileSpreadsheet } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "excel-to-csv",
  name: "Excel to CSV",
  seoTitle: "Excel to CSV Converter: XLSX, XLS and ODS, No Upload",
  description:
    "Convert Excel sheets (.xlsx, .xls, .ods) to CSV or JSON in your browser. Pick a sheet or export all, keep dates readable and leading zeros intact.",
  tagline:
    "Turn any sheet of an Excel workbook into CSV or JSON, without opening Excel.",
  category: "data",
  group: "converters",
  audiences: ["data-analysts", "small-business", "developers", "finance"],
  keywords: [
    "excel to csv",
    "xlsx to csv",
    "convert excel to csv",
    "xls to csv",
    "excel to json",
    "xlsx to json",
    "ods to csv",
    "convert all sheets to csv",
  ],
  icon: FileSpreadsheet,
  related: [
    "csv-to-excel",
    "csv-viewer",
    "pdf-to-excel",
    "bank-reconciliation",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
  featured: true,
});
