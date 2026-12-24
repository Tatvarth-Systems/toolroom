import { Split } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "thread-splitter",
  name: "Thread Splitter",
  seoTitle: "Thread Splitter: Turn Long Text into X and Threads Posts",
  description:
    "Turn a long text into a numbered thread for X, Threads, Bluesky or Mastodon. Posts end at full sentences and always fit. Free, private, no account needed.",
  tagline: "Turn a long text into a thread whose posts end at full sentences.",
  category: "social",
  group: "writing",
  audiences: ["marketers", "writers", "educators"],
  keywords: [
    "thread splitter",
    "twitter thread maker",
    "x thread generator",
    "thread maker",
    "split text into tweets",
    "threads app splitter",
    "bluesky thread maker",
    "mastodon thread",
    "tweet splitter",
  ],
  icon: Split,
  related: [
    "text-splitter",
    "social-post-character-counter",
    "linkedin-text-formatter",
    "readability-checker",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
