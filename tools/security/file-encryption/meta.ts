import { FileLock2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "file-encryption",
  name: "File Encryption",
  seoTitle: "Encrypt Files with a Password: Any Type, No Upload",
  description:
    "Password protect any file with AES-256, from photos and PDFs to videos and ZIPs, and open it again on the same page. Files never leave your device.",
  tagline: "Put a password on any file, whatever its type.",
  category: "security",
  group: "encryption",
  audiences: ["small-business", "finance"],
  keywords: [
    "encrypt file",
    "file encryption online",
    "password protect file",
    "decrypt file",
    "encrypt pdf photo video",
    "aes 256 file encryption",
    "lock files with password",
    "encrypt file before uploading to cloud",
  ],
  icon: FileLock2,
  related: [
    "text-encryption",
    "secret-splitter",
    "file-checksum",
    "password-generator",
    "protect-pdf",
    "password-protect-zip",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
