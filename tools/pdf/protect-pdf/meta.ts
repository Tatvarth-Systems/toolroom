import { FileLock2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "protect-pdf",
  name: "Protect PDF",
  seoTitle: "Protect PDF: Add a Password Online, Free",
  description:
    "Put a password on a PDF, or limit printing, copying and changes. AES-256 encryption for one or many files, done in your browser without uploading them.",
  tagline: "Lock PDFs with a password before you send them.",
  category: "pdf",
  group: "security",
  audiences: ["small-business", "finance", "educators", "hr-teams"],
  keywords: [
    "protect pdf",
    "password protect pdf",
    "encrypt pdf",
    "add password to pdf",
    "lock pdf",
    "pdf password online free",
    "change pdf password",
    "prevent copying from pdf",
  ],
  icon: FileLock2,
  related: [
    "unlock-pdf",
    "redact-pdf",
    "file-encryption",
    "password-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-30",
  status: "stable",
});
