import { MessageCircle } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "whatsapp-text-formatter",
  name: "WhatsApp Text Formatter",
  seoTitle: "WhatsApp Text Formatter: Bold, Italic, Lists and Preview",
  description:
    "Format WhatsApp messages with bold, italic, lists, quotes and code, and preview them first. Also converts ChatGPT and Markdown text. Nothing is sent.",
  tagline:
    "Format a message, see how it will look, and paste it into WhatsApp.",
  category: "social",
  group: "writing",
  audiences: ["small-business", "marketers", "educators"],
  keywords: [
    "whatsapp text formatter",
    "whatsapp bold text",
    "how to bold in whatsapp",
    "whatsapp italic",
    "whatsapp strikethrough",
    "whatsapp message preview",
    "chatgpt to whatsapp",
    "markdown to whatsapp",
    "whatsapp bullet points",
  ],
  icon: MessageCircle,
  related: [
    "whatsapp-link-generator",
    "qr-code-generator",
    "sms-character-counter",
    "markdown-to-html",
    "text-cleaner",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
