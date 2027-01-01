import { MicVocal } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "microphone-test",
  name: "Microphone Test",
  seoTitle: "Microphone Test: Check Your Mic Before a Call",
  description:
    "Check in seconds whether your microphone works, how loud it is and how you sound to others. Compare several microphones. Nothing is sent.",
  tagline: "See whether your microphone works, and hear how others hear you.",
  category: "device-tests",
  group: "screen-and-sound",
  audiences: [
    "educators",
    "students",
    "small-business",
    "marketers",
    "job-seekers",
  ],
  keywords: [
    "microphone test",
    "mic test",
    "test my microphone",
    "check microphone online",
    "is my mic working",
    "headset test",
    "microphone check",
    "hear my own microphone",
    "mic not working",
  ],
  icon: MicVocal,
  related: [
    "speaker-test",
    "voice-recorder",
    "webcam-recorder",
    "tone-generator",
    "background-noise-remover",
  ],
  addedAt: "2026-12-25",
  updatedAt: "2026-12-30",
  status: "stable",
});
