import { MailSearch } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "msg-viewer",
  name: "MSG Viewer",
  seoTitle: "MSG Viewer: Open Outlook MSG Files Without Outlook",
  description:
    "Open Outlook .msg files on a Mac, Chromebook, phone or PC without Outlook. Read the message, save the attachments and convert MSG to EML. No upload.",
  tagline: "Got an Outlook file but no Outlook? Open it here.",
  category: "files",
  group: "open-and-inspect",
  audiences: ["small-business", "educators"],
  keywords: [
    "msg viewer",
    "open msg file",
    "msg file opener",
    "open msg file on mac",
    "msg to eml",
    "convert msg to eml",
    "view outlook msg without outlook",
    "extract attachments from msg",
  ],
  icon: MailSearch,
  related: [
    "eml-viewer",
    "winmail-dat-opener",
    "mbox-viewer",
    "office-metadata-remover",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
