import { AudioWaveform } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "background-noise-remover",
  name: "Background Noise Remover",
  seoTitle: "Background Noise Remover for Voice Recordings",
  description:
    "Take hiss, fans, traffic and hum out of a voice recording. Hear ten seconds first, choose the strength and save as MP3. It all happens on your device.",
  tagline:
    "Clean up a voice recording: hiss, fans and traffic go, the voice stays.",
  category: "media",
  group: "audio",
  audiences: ["educators", "writers", "students", "marketers"],
  keywords: [
    "background noise remover",
    "remove background noise from audio",
    "noise reduction online",
    "remove hiss from recording",
    "clean up audio",
    "remove fan noise",
    "voice cleaner",
    "denoise audio",
    "remove wind noise from audio",
  ],
  icon: AudioWaveform,
  related: [
    "silence-remover",
    "audio-volume-changer",
    "audio-trimmer",
    "add-audio-to-video",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
