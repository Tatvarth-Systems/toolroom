import { EyeOff } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "secret-redactor",
  name: "Secret Redactor",
  seoTitle: "Redact Logs: Hide Passwords, Tokens, Emails and IPs",
  description:
    "Hide passwords, API keys, emails, IP addresses and card numbers in logs before you share them. Same value, same placeholder. Works in your browser.",
  tagline: "Make a log safe to paste into a ticket, a chat or an AI assistant.",
  category: "developer",
  group: "devops",
  audiences: ["developers"],
  keywords: [
    "redact logs",
    "log sanitizer",
    "remove secrets from logs",
    "mask api keys",
    "anonymize logs",
    "redact sensitive data",
    "hide ip addresses",
    "log scrubber",
    "mask email addresses",
  ],
  icon: EyeOff,
  related: ["har-viewer", "env-file-compare", "jwt-decoder"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
