import { Fingerprint } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "password-hash-generator",
  name: "Password Hash Generator",
  seoTitle: "Bcrypt, Argon2 and Scrypt Hash Generator and Checker",
  description:
    "Create bcrypt, Argon2id and scrypt password hashes with sensible settings, or check whether a password fits a hash. Hashed on your own device.",
  tagline: "Create a password hash, or test whether a password fits one.",
  category: "security",
  group: "hashing",
  audiences: ["developers"],
  keywords: [
    "bcrypt generator",
    "bcrypt hash generator",
    "bcrypt checker",
    "argon2 hash generator",
    "argon2id online",
    "scrypt generator",
    "password hash generator",
    "bcrypt verify",
    "password_hash online",
  ],
  icon: Fingerprint,
  related: [
    "hash-identifier",
    "htpasswd-generator",
    "hash-generator",
    "password-generator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
