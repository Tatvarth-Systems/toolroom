import { Dices } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "random-string-generator",
  name: "Random String and Key Generator",
  seoTitle: "Random String Generator and Secret Key Generator",
  description:
    "Generate random strings, API keys and 256-bit secrets in hex or Base64, with the strength shown in bits. Made by your browser's secure randomness.",
  tagline:
    "Make random strings, tokens and secret keys, and see how strong they are.",
  category: "developer",
  group: "generators",
  audiences: ["developers"],
  keywords: [
    "random string generator",
    "secret key generator",
    "api key generator",
    "random token generator",
    "256 bit key generator",
    "jwt secret generator",
    "random hex generator",
    "random alphanumeric generator",
  ],
  icon: Dices,
  related: ["uuid-generator", "key-pair-generator", "jwt-generator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
