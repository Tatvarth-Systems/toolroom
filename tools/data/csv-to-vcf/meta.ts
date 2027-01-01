import { BookUser } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-to-vcf",
  name: "CSV to VCF",
  seoTitle: "CSV to VCF Converter: Excel Contacts to Phone",
  description:
    "Convert an Excel or CSV contact list into a .vcf file you can import into Android, iPhone or Google Contacts. Adds +91 to local numbers. Free, no upload.",
  tagline:
    "Turn a spreadsheet of names and numbers into a contacts file your phone can import.",
  category: "data",
  group: "converters",
  audiences: ["small-business", "marketers", "educators"],
  keywords: [
    "csv to vcf",
    "excel to vcf",
    "convert excel contacts to phone",
    "csv to vcard",
    "import contacts from excel to android",
    "excel to iphone contacts",
    "bulk contacts to phone",
  ],
  icon: BookUser,
  related: [
    "phone-number-formatter",
    "vcf-to-csv",
    "excel-to-csv",
    "csv-viewer",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
