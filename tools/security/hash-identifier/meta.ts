import { ScanSearch } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "hash-identifier",
  name: "Hash Identifier",
  seoTitle: "Hash Identifier: What Type of Hash Is This?",
  description:
    "Paste a hash to find out its type, from MD5 and SHA-256 to bcrypt, NTLM and Argon2, with the reason for each guess. Works on up to 100 lines at once.",
  tagline:
    "Find out which kind of hash you are looking at, and how sure that is.",
  category: "security",
  group: "hashing",
  audiences: ["developers", "students"],
  keywords: [
    "hash identifier",
    "identify hash type",
    "hash analyzer",
    "what type of hash is this",
    "hash type checker",
    "hash detector",
    "md5 or ntlm",
    "password hash type",
  ],
  icon: ScanSearch,
  related: [
    "password-hash-generator",
    "hash-generator",
    "file-checksum",
    "jwt-decoder",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
