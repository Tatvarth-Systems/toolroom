import { KeyRound } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "password-generator",
  name: "Password Generator",
  seoTitle: "Strong Password Generator: Random and Easy to Copy",
  description:
    "Generate strong random passwords that websites accept. Set the length and symbols, make up to 100 at once and see the real strength. Made on your device.",
  tagline:
    "Make a strong password that the website will accept the first time.",
  category: "security",
  group: "passwords",
  audiences: ["small-business", "students", "developers"],
  keywords: [
    "password generator",
    "strong password generator",
    "random password generator",
    "secure password generator",
    "create password",
    "wifi password generator",
    "16 character password",
    "password maker",
    "bulk password generator",
  ],
  icon: KeyRound,
  related: [
    "passphrase-generator",
    "password-strength-checker",
    "password-checkup",
    "pin-generator",
    "random-string-generator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
