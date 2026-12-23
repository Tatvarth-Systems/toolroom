import { LockOpen } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "zip-password-remover",
  name: "ZIP Password Remover",
  seoTitle: "Remove the Password from a ZIP File You Can Open",
  description:
    "Save a copy of a locked ZIP without its password, so you don't have to type it each time. You need to know the password. Several ZIPs at once, no upload.",
  tagline: "Stop typing the same ZIP password: save an unlocked copy.",
  category: "files",
  group: "archives",
  audiences: ["finance", "small-business"],
  keywords: [
    "zip password remover",
    "remove password from zip",
    "unlock zip file",
    "decrypt zip",
    "unprotect zip",
    "save zip without password",
    "open locked zip",
    "zip unlocker",
  ],
  icon: LockOpen,
  related: ["zip-extractor", "password-protect-zip", "unlock-pdf"],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
