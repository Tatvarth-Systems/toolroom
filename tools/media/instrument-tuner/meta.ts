import { Guitar } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "instrument-tuner",
  name: "Instrument Tuner",
  seoTitle: "Online Tuner for Guitar, Bass, Ukulele and Violin",
  description:
    "Tune guitar, bass, ukulele, violin, cello, mandolin or banjo with your microphone. Shows how far off a string is and plays the right note.",
  tagline:
    "Tune your instrument with the microphone of your phone or computer.",
  category: "media",
  group: "sound",
  audiences: ["students", "educators"],
  keywords: [
    "guitar tuner",
    "online tuner",
    "instrument tuner",
    "ukulele tuner",
    "bass tuner",
    "violin tuner",
    "chromatic tuner",
    "tune guitar online",
    "drop d tuner",
    "tuner with microphone",
  ],
  icon: Guitar,
  related: ["metronome", "tone-generator", "pitch-changer", "voice-recorder"],
  addedAt: "2026-12-25",
  updatedAt: "2026-12-30",
  status: "stable",
});
