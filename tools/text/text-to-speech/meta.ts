import { AudioLines } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "text-to-speech",
  name: "Text to Speech",
  seoTitle: "Text to Speech Online: Private, On-Device Voices",
  description:
    "Read text aloud in Hindi, English and more using the voices built into your device. Your text is never sent to a server. Free, no sign-up.",
  tagline: "Have any text read aloud by your device, privately.",
  category: "text",
  group: "codes-and-scripts",
  audiences: ["students", "writers", "educators"],
  keywords: [
    "text to speech",
    "text to speech online",
    "read text aloud",
    "hindi text to speech",
    "text to voice",
    "free text to speech",
    "tts online",
    "private text to speech",
  ],
  icon: AudioLines,
  related: ["word-counter", "readability-checker", "nato-phonetic-alphabet"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
