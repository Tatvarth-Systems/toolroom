import { FileDigit } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "text-to-binary",
  name: "Text to Binary and Hex Converter",
  seoTitle: "Text to Binary, Hex, Decimal and Octal Converter",
  description:
    "Convert text to binary, hex, decimal, octal or Base32 bytes and back. Shows the UTF-8 bytes behind each character. Free, and runs in your browser.",
  tagline:
    "See text as binary, hex, decimal, octal or Base32 bytes, and turn it back.",
  category: "developer",
  group: "encoders",
  audiences: ["developers", "students"],
  keywords: [
    "text to binary",
    "binary to text",
    "text to hex",
    "hex to text",
    "ascii to binary",
    "string to hex",
    "text to ascii",
    "base32 encode",
    "base32 decode",
  ],
  icon: FileDigit,
  related: ["base64-encoder", "url-encoder", "hex-viewer"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
