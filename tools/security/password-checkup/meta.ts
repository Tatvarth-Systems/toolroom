import { ListChecks } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "password-checkup",
  name: "Saved Password Checkup",
  seoTitle: "Password Checkup: Find Reused and Weak Passwords",
  description:
    "Open the password file exported from Chrome, Safari, Firefox or Bitwarden and find reused, similar and weak passwords. The file is never uploaded.",
  tagline: "See which of your saved passwords to change first.",
  category: "security",
  group: "passwords",
  audiences: ["small-business", "students"],
  keywords: [
    "password checkup",
    "find reused passwords",
    "password audit",
    "check saved passwords",
    "duplicate password finder",
    "weak password finder",
    "chrome password csv",
    "password manager audit",
    "similar passwords",
  ],
  icon: ListChecks,
  related: [
    "password-strength-checker",
    "password-generator",
    "passphrase-generator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
