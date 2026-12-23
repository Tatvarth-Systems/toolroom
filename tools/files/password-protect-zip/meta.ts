import { FileLock2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "password-protect-zip",
  name: "Password Protect ZIP",
  seoTitle: "Password Protect a ZIP File or Folder, No Upload",
  description:
    "Put a password on a ZIP file or make a locked ZIP from files and folders. AES-256 encryption, made on your device. Neither files nor password are sent.",
  tagline: "Lock files, folders or a finished ZIP with a password.",
  category: "files",
  group: "archives",
  audiences: ["small-business", "finance"],
  keywords: [
    "password protect zip",
    "zip with password",
    "encrypt zip file",
    "add password to zip",
    "lock zip file",
    "password protect folder",
    "aes 256 zip",
    "secure zip online",
    "create encrypted zip",
  ],
  icon: FileLock2,
  related: [
    "file-encryption",
    "zip-password-remover",
    "password-generator",
    "zip-creator",
    "protect-pdf",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
