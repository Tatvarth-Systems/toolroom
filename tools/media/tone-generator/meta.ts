import { AudioWaveform } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "tone-generator",
  name: "Tone Generator",
  seoTitle: "Tone Generator: 20 Hz to 20 kHz, with Sweep",
  description:
    "Play any tone from 20 Hz to 20,000 Hz as sine, square, triangle or sawtooth, left or right. Run a sweep and save the sound as WAV or MP3.",
  tagline: "Play and save exact tones and sweeps from 20 Hz to 20 kHz.",
  category: "media",
  group: "sound",
  audiences: ["educators", "students", "developers"],
  keywords: [
    "tone generator",
    "frequency generator",
    "sine wave generator",
    "online tone generator",
    "hz generator",
    "frequency sweep",
    "speaker test tone",
    "test tone 1khz",
    "440 hz tone",
    "signal generator",
  ],
  icon: AudioWaveform,
  related: [
    "speaker-test",
    "white-noise-generator",
    "instrument-tuner",
    "microphone-test",
    "ringtone-maker",
  ],
  addedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  status: "stable",
});
