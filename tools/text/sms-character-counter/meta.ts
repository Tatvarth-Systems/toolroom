import { MessageSquareText } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "sms-character-counter",
  name: "SMS Character Counter",
  seoTitle: "SMS Character Counter: GSM-7, Unicode and SMS Segments",
  description:
    "Count SMS characters and segments, see whether a message goes as GSM-7 or Unicode, and find the characters that cost an extra SMS. Free, in your browser.",
  tagline: "See how many SMS a message takes, and which characters cost extra.",
  category: "text",
  group: "counters",
  audiences: ["marketers", "small-business", "developers"],
  keywords: [
    "sms character counter",
    "sms length calculator",
    "sms segment calculator",
    "gsm 7 character counter",
    "unicode sms length",
    "160 character sms",
    "bulk sms character count",
    "hindi sms character count",
  ],
  icon: MessageSquareText,
  related: ["character-counter", "unicode-inspector", "word-counter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
