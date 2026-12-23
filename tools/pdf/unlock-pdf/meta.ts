import { FileKey2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "unlock-pdf",
  name: "Unlock PDF",
  seoTitle: "Unlock PDF: Remove a Password You Know",
  description:
    "Remove the password from bank statements, payslips and other PDFs once you have typed it, and lift print or copy limits. Many files at once, no upload.",
  tagline: "Save a copy that opens without the password.",
  category: "pdf",
  group: "security",
  audiences: ["finance", "small-business", "students"],
  keywords: [
    "unlock pdf",
    "remove password from pdf",
    "pdf password remover",
    "decrypt pdf",
    "remove pdf restrictions",
    "unlock bank statement pdf",
    "unlock aadhaar pdf",
    "unsecure pdf",
  ],
  icon: FileKey2,
  related: ["protect-pdf", "merge-pdf", "pdf-to-excel", "pdf-inspector"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
