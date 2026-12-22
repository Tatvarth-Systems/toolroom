import { Fingerprint } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "browser-privacy-check",
  name: "Browser Privacy Check",
  seoTitle: "What Does My Browser Reveal? Fingerprint Check",
  description:
    "See what every website can read from your browser without asking, and whether a private window hides you. Read on your device, never sent or saved.",
  tagline: "See what every website can read about you without asking.",
  category: "security",
  group: "safety-checks",
  audiences: ["students", "developers"],
  keywords: [
    "browser fingerprint test",
    "what does my browser reveal",
    "browser privacy test",
    "what websites know about me",
    "fingerprint check",
    "incognito test",
    "device fingerprint",
    "browser information",
  ],
  icon: Fingerprint,
  related: [
    "user-agent-parser",
    "tracking-link-cleaner",
    "password-checkup",
    "image-metadata-viewer",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
