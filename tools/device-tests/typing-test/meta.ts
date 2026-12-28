import { Gauge } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "typing-test",
  name: "Typing Test",
  seoTitle: "Typing Test: Words a Minute in English and Hindi",
  description:
    "Measure your typing speed and accuracy in 1, 2, 5 or 10 minutes, in English, in Hindi or with your own text. Shows keystrokes an hour for job tests.",
  tagline: "Measure your typing speed in English or Hindi.",
  category: "device-tests",
  group: "keyboard-and-mouse",
  audiences: ["job-seekers", "students", "writers"],
  keywords: [
    "typing test",
    "typing speed test",
    "wpm test",
    "hindi typing test",
    "typing test 10 minutes",
    "key depressions per hour",
    "typing test with own text",
    "english typing test",
    "typing accuracy test",
  ],
  icon: Gauge,
  related: [
    "keyboard-tester",
    "resume-builder",
    "kruti-dev-to-unicode",
    "word-counter",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
