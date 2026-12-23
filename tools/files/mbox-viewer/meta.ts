import { Mailbox } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "mbox-viewer",
  name: "MBOX Viewer",
  seoTitle: "MBOX Viewer: Open Gmail Takeout and Mailbox Files",
  description:
    "Open large MBOX files from Google Takeout, Thunderbird or Apple Mail. Search messages, read them, and save emails or all attachments. No upload.",
  tagline: "Search a whole mailbox without a mail program.",
  category: "files",
  group: "open-and-inspect",
  audiences: ["small-business", "data-analysts"],
  keywords: [
    "mbox viewer",
    "open mbox file",
    "google takeout mbox viewer",
    "gmail takeout viewer",
    "mbox to eml",
    "extract attachments from mbox",
    "mbox to csv",
    "read mbox file online",
  ],
  icon: Mailbox,
  related: ["eml-viewer", "msg-viewer", "zip-extractor", "email-extractor"],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
