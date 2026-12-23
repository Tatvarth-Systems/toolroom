import { LockOpen } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "unprotect-excel-sheet",
  name: "Unprotect Excel Sheet",
  seoTitle: "Unprotect an Excel Sheet Without the Password",
  description:
    "Remove sheet and workbook protection from your Excel files when the password is lost. Values, formulas and formats stay, and nothing is uploaded.",
  tagline: "Locked out of your own spreadsheet? Edit its cells again.",
  category: "files",
  group: "office",
  audiences: ["small-business", "finance"],
  keywords: [
    "unprotect excel sheet",
    "unprotect excel without password",
    "remove excel sheet protection",
    "unlock excel sheet",
    "excel password forgotten",
    "remove workbook protection",
    "unlock xlsx cells",
    "unprotect excel online",
  ],
  icon: LockOpen,
  related: [
    "office-metadata-remover",
    "excel-to-csv",
    "unlock-pdf",
    "compare-files",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
