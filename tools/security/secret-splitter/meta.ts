import { Split } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "secret-splitter",
  name: "Secret Splitter",
  seoTitle: "Split a Password or Recovery Key into Shares (Shamir)",
  description:
    "Split a master password or recovery code into printable shares, so that any 3 of 5 people can bring it back but one alone can't. Works in your browser.",
  tagline:
    "Share a secret among people you trust, so no single one can open it.",
  category: "security",
  group: "encryption",
  audiences: ["developers", "small-business"],
  keywords: [
    "shamir secret sharing",
    "split password",
    "secret sharing tool",
    "split recovery key",
    "split secret into shares",
    "3 of 5 shares",
    "digital inheritance password",
    "emergency access password",
  ],
  icon: Split,
  related: [
    "text-encryption",
    "passphrase-generator",
    "file-encryption",
    "password-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
