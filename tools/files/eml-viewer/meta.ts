import { MailOpen } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "eml-viewer",
  name: "EML Viewer",
  seoTitle: "EML Viewer: Open EML Files Online Without Outlook",
  description:
    "Open .eml files in your browser and read the text, see who sent it and save the attachments. Remote pictures stay blocked, and nothing is uploaded.",
  tagline: "Read a saved email without setting up a mail program.",
  category: "files",
  group: "open-and-inspect",
  audiences: ["small-business", "writers"],
  keywords: [
    "eml viewer",
    "open eml file",
    "eml file opener",
    "read eml online",
    "eml to pdf",
    "view eml without outlook",
    "extract attachments from eml",
    "emlx viewer",
  ],
  icon: MailOpen,
  related: [
    "msg-viewer",
    "mbox-viewer",
    "email-header-analyzer",
    "winmail-dat-opener",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
