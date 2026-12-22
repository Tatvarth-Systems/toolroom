import { FileLock } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "htpasswd-generator",
  name: "Htpasswd Generator",
  seoTitle: "Htpasswd Generator for Apache and Nginx Basic Auth",
  description:
    "Create an .htpasswd file for several users with bcrypt, SHA-512 or apr1, plus the Apache or nginx settings to go with it. Runs in your browser.",
  tagline: "Put a password on a folder or site without the command line.",
  category: "security",
  group: "hashing",
  audiences: ["developers", "small-business"],
  keywords: [
    "htpasswd generator",
    "htpasswd",
    "basic auth generator",
    "nginx basic auth",
    "apache password protect directory",
    "htaccess password generator",
    "htpasswd bcrypt",
    "apr1 generator",
  ],
  icon: FileLock,
  related: [
    "password-hash-generator",
    "password-generator",
    "hash-identifier",
    "chmod-calculator",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
