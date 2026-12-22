import { Grip } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pin-generator",
  name: "PIN Generator",
  seoTitle: "Random PIN Generator: 4, 6 and 8 Digits, Hard to Guess",
  description:
    "Generate a random 4 or 6-digit PIN that isn't a birthday, a run or a keypad pattern, or check whether the PIN you use now is easy to guess. No sign-up.",
  tagline:
    "Get a PIN nobody will guess in three tries, or check the one you use.",
  category: "security",
  group: "passwords",
  audiences: ["small-business", "students"],
  keywords: [
    "pin generator",
    "random pin generator",
    "4 digit pin generator",
    "6 digit pin generator",
    "atm pin generator",
    "random 4 digit number",
    "upi pin ideas",
    "pin checker",
    "most common pins",
  ],
  icon: Grip,
  related: [
    "password-generator",
    "random-number-generator",
    "passphrase-generator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
