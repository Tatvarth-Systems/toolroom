import { Radio } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "morse-code-translator",
  name: "Morse Code Translator",
  seoTitle: "Morse Code Translator: Text to Morse, Audio and Back",
  description:
    "Translate text to Morse code and Morse back to text, then play it as sound or download a WAV file. Adjustable speed and tone. Free, in your browser.",
  tagline: "Write and read Morse code, and hear it at the speed you choose.",
  category: "text",
  group: "codes-and-scripts",
  audiences: ["students", "educators", "developers"],
  keywords: [
    "morse code translator",
    "text to morse code",
    "morse code to text",
    "morse code decoder",
    "morse code audio",
    "morse code sound generator",
    "learn morse code",
    "sos in morse code",
  ],
  icon: Radio,
  related: ["nato-phonetic-alphabet", "text-to-binary", "text-to-speech"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
