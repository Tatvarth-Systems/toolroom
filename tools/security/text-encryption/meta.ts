import { MessageSquareLock } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "text-encryption",
  name: "Text Encryption",
  seoTitle: "Encrypt Text with a Password, or Decrypt It (AES-256)",
  description:
    "Lock a message with a password using AES-256, then send it as text or as a web page that opens itself. Encrypted in your browser, never uploaded.",
  tagline: "Lock a message with a password before you send it.",
  category: "security",
  group: "encryption",
  audiences: ["small-business", "developers"],
  keywords: [
    "encrypt text",
    "text encryption",
    "decrypt text",
    "encrypt message with password",
    "aes 256 encrypt online",
    "password protect text",
    "encrypted message",
    "aes-gcm encryption",
    "secret message",
  ],
  icon: MessageSquareLock,
  related: [
    "file-encryption",
    "secret-splitter",
    "password-generator",
    "passphrase-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
