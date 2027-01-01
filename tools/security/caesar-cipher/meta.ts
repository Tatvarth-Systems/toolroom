import { RotateCw } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "caesar-cipher",
  name: "Caesar Cipher",
  seoTitle: "Caesar Cipher Decoder and Encoder, ROT13, Vigenère",
  description:
    "Encode and decode Caesar, ROT13, Vigenère and Atbash ciphers. Tries all 25 shifts at once and puts the most likely one first. Free, in your browser.",
  tagline: "Make and solve classic ciphers, even without knowing the key.",
  category: "security",
  group: "encryption",
  audiences: ["students", "educators"],
  keywords: [
    "caesar cipher",
    "caesar cipher decoder",
    "rot13",
    "rot13 decoder",
    "vigenere cipher",
    "vigenere decoder without key",
    "atbash cipher",
    "shift cipher",
    "cipher solver",
  ],
  icon: RotateCw,
  related: [
    "morse-code-translator",
    "reverse-text",
    "text-encryption",
    "hash-identifier",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-30",
  status: "stable",
});
