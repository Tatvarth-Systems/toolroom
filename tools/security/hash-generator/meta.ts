import { Hash } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "hash-generator",
  name: "Hash Generator",
  seoTitle: "Hash Generator: MD5, SHA-1, SHA-256, SHA-512, HMAC",
  description:
    "Create MD5, SHA-1, SHA-256, SHA-512, SHA-3 and HMAC hashes of any text at once, and find out which one matches a hash you have. Runs in your browser.",
  tagline:
    "Hash text with every common algorithm at once, with or without a secret key.",
  category: "security",
  group: "hashing",
  audiences: ["developers"],
  keywords: [
    "hash generator",
    "sha256 generator",
    "md5 generator",
    "sha512 hash",
    "sha1 hash",
    "hmac generator",
    "hmac sha256",
    "sha3 hash",
    "hash calculator",
  ],
  icon: Hash,
  related: ["file-checksum", "random-string-generator", "base64-encoder"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
