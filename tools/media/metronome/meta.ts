import { Metronome } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "metronome",
  name: "Metronome",
  seoTitle: "Online Metronome with Tap Tempo and Accents",
  description:
    "A steady metronome from 20 to 300 BPM with tap tempo, accents, silent beats, triplets and a mode that gets faster as you practise. Free, no app.",
  tagline: "Keep time from 20 to 300 BPM, with accents and tap tempo.",
  category: "media",
  group: "sound",
  audiences: ["students", "educators"],
  keywords: [
    "metronome",
    "online metronome",
    "metronome online free",
    "tap tempo",
    "bpm counter",
    "click track",
    "metronome 120 bpm",
    "practice metronome",
    "metronome with accents",
  ],
  icon: Metronome,
  related: [
    "instrument-tuner",
    "tone-generator",
    "audio-speed-changer",
    "stopwatch",
  ],
  addedAt: "2026-12-25",
  updatedAt: "2026-12-30",
  status: "stable",
});
