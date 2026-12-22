import { Contact } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "vcf-to-csv",
  name: "VCF to CSV",
  seoTitle: "VCF to CSV Converter: Phone Contacts to Excel",
  description:
    "Convert a .vcf contacts file from Android, iPhone, Google or Outlook to CSV for Excel. Reads vCard 2.1, 3.0 and 4.0 and Hindi names. Nothing is uploaded.",
  tagline: "Turn a phone's .vcf contacts export into a spreadsheet, privately.",
  category: "data",
  group: "converters",
  audiences: ["small-business", "data-analysts", "marketers"],
  keywords: [
    "vcf to csv",
    "vcf to excel",
    "vcard to csv",
    "convert contacts to excel",
    "export phone contacts to excel",
    "vcf file to excel",
    "android contacts to csv",
    "iphone contacts to csv",
  ],
  icon: Contact,
  related: ["csv-to-vcf", "csv-to-excel", "csv-viewer"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
