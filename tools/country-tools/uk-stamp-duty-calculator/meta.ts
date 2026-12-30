import { House } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "uk-stamp-duty-calculator",
  name: "UK Stamp Duty Calculator",
  seoTitle: "Stamp Duty Calculator 2026/27: England, Scotland, Wales",
  description:
    "Work out stamp duty on a home in England or Northern Ireland, LBTT in Scotland or LTT in Wales. First-time buyers, second homes and buyers from abroad.",
  tagline: "Know the tax on a home before you make an offer.",
  category: "country-tools",
  group: "united-kingdom",
  audiences: ["finance", "small-business"],
  keywords: [
    "stamp duty calculator",
    "sdlt calculator",
    "lbtt calculator",
    "ltt calculator",
    "land transaction tax calculator",
    "first time buyer stamp duty",
    "second home stamp duty",
    "buy to let stamp duty",
    "stamp duty scotland",
    "stamp duty wales",
  ],
  icon: House,
  related: [
    "mortgage-calculator",
    "emi-calculator",
    "uk-take-home-pay-calculator",
    "percentage-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
  country: "GB",
});
