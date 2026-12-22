import { BookKey } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "passphrase-generator",
  name: "Passphrase Generator",
  seoTitle: "Passphrase Generator: Random Words You Can Remember",
  description:
    "Create a passphrase of random words that is easy to remember and hard to guess. Uses the EFF word list, with the strength in bits. Made in your browser.",
  tagline:
    "Get a password made of random words, for the few you must remember.",
  category: "security",
  group: "passwords",
  audiences: ["small-business", "students", "developers", "writers"],
  keywords: [
    "passphrase generator",
    "random word password generator",
    "diceware generator",
    "memorable password generator",
    "master password generator",
    "easy to remember password",
    "word password generator",
    "eff word list",
  ],
  icon: BookKey,
  related: [
    "password-generator",
    "password-strength-checker",
    "password-checkup",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
