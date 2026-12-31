import { Mails } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "mail-merge",
  name: "Mail Merge",
  seoTitle: "Mail Merge Online: Word Template and Excel List, Free",
  description:
    "Fill a Word template with the rows of an Excel list. Get one Word file for each person or one file to print. Free, private and without Microsoft Office.",
  tagline: "Fill one Word template for a whole list of people.",
  category: "office",
  group: "letters-and-certificates",
  audiences: ["hr-teams", "small-business", "educators"],
  keywords: [
    "mail merge online",
    "mail merge from excel to word",
    "word template from excel",
    "mail merge without word",
    "bulk letter generator",
    "generate word documents from excel",
    "mail merge to separate files",
    "personalised messages from excel",
  ],
  icon: Mails,
  related: [
    "certificate-maker",
    "offer-letter-generator",
    "word-to-pdf",
    "excel-to-csv",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
