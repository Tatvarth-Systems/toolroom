import { Gauge } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "password-strength-checker",
  name: "Password Strength Checker",
  seoTitle: "Password Strength Checker: How Long to Crack It?",
  description:
    "Check how strong a password is, how long it would take to crack and what makes it weak, in plain words. The password never leaves your browser.",
  tagline: "Find out how long your password would last, and why.",
  category: "security",
  group: "passwords",
  audiences: ["small-business", "students", "developers", "educators"],
  keywords: [
    "password strength checker",
    "password strength test",
    "how strong is my password",
    "how long to crack my password",
    "password checker",
    "test my password",
    "password security check",
    "password strength meter",
  ],
  icon: Gauge,
  related: [
    "password-generator",
    "password-checkup",
    "passphrase-generator",
    "hash-generator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
