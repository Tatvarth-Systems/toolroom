import {
  ChartColumn,
  GraduationCap,
  Landmark,
  Megaphone,
  PenLine,
  PenTool,
  Presentation,
  Store,
  Terminal,
} from "lucide-react";

import type { Audience } from "./types";

/**
 * The people ToolRoom is built for, in display order. Tools list the
 * audiences they serve; an audience page appears once it has a public tool.
 * Slugs are URLs: never rename one.
 */
export const audiences = [
  {
    slug: "developers",
    name: "Developers",
    title: "Free tools for developers",
    description:
      "Free, private browser tools for developers: format JSON, encode data, test regex, generate IDs and more without pasting code into random servers.",
    intro: [
      "The everyday utilities you would otherwise search for mid-task: formatters, encoders, generators and converters that open instantly and work offline.",
      "Every tool runs locally, so API responses, tokens and production data you paste in never leave your machine.",
    ],
    icon: Terminal,
    featured: ["json-formatter"],
  },
  {
    slug: "designers",
    name: "Designers",
    title: "Free tools for designers",
    description:
      "Free browser tools for designers: colors, palettes, contrast checks, image resizing and CSS helpers. Fast, private and no sign-up needed.",
    intro: [
      "Color pickers, palette builders, contrast checkers and image helpers that give you copy-ready values for your design files and stylesheets.",
      "Images and assets are processed in your browser, so client work stays confidential.",
    ],
    icon: PenTool,
  },
  {
    slug: "students",
    name: "Students",
    title: "Free tools for students",
    description:
      "Free online tools for students: word counters, calculators, unit converters, PDF helpers and more. No sign-up needed, and they work on any device.",
    intro: [
      "Check essay word counts, convert units, merge assignment PDFs and work through calculations with the steps shown.",
      "Everything works in the browser on a laptop or phone, with no account to create and nothing to install.",
    ],
    icon: GraduationCap,
    featured: ["word-counter"],
  },
  {
    slug: "educators",
    name: "Educators",
    title: "Free tools for teachers and educators",
    description:
      "Free browser tools for teachers: count words, prepare documents, convert units and build classroom materials. Private, quick and free to share.",
    intro: [
      "Prepare handouts, check reading lengths, convert files and build quick classroom examples without juggling software licences.",
      "Student work you paste in is processed on your device and never uploaded.",
    ],
    icon: Presentation,
    featured: ["word-counter"],
  },
  {
    slug: "writers",
    name: "Writers",
    title: "Free tools for writers and editors",
    description:
      "Free writing tools: word and character counters, case converters, text cleanup and comparison. Private by design, so your drafts stay yours.",
    intro: [
      "Hit word limits, fix letter case, clean pasted text and compare revisions. Small tools that remove friction from writing and editing.",
      "Your drafts are never uploaded, which makes these tools safe for unpublished manuscripts and client copy.",
    ],
    icon: PenLine,
    featured: ["word-counter"],
  },
  {
    slug: "marketers",
    name: "Marketers",
    title: "Free tools for marketers",
    description:
      "Free marketing tools: character counters for every platform, UTM builders, image resizers and copy helpers. Quick, private and no sign-up.",
    intro: [
      "Fit copy to platform limits, build tracking links, resize images for every channel and tidy up campaign data.",
      "Campaign plans and customer data stay in your browser rather than on a third-party server.",
    ],
    icon: Megaphone,
    featured: ["word-counter"],
  },
  {
    slug: "small-business",
    name: "Small businesses",
    title: "Free tools for small businesses",
    description:
      "Free business tools for owners and freelancers: GST and margin calculators, invoice helpers, PDF tools and more. Private, simple and free.",
    intro: [
      "Calculate GST and margins, prepare documents and handle the everyday admin of running a business without paying for another subscription.",
      "Prices, customer details and financial figures are processed in your browser and never stored by us.",
    ],
    icon: Store,
  },
  {
    slug: "data-analysts",
    name: "Data analysts",
    title: "Free tools for data analysts",
    description:
      "Free browser tools for data analysts: convert CSV and JSON, clean exports, inspect files and run quick calculations without uploading data.",
    intro: [
      "Convert between data formats, remove duplicates, inspect large files and do quick sums before the real analysis starts.",
      "Datasets are read by your browser and stay on your device, which matters when they contain customer or financial records.",
    ],
    icon: ChartColumn,
  },
  {
    slug: "finance",
    name: "Accountants and finance",
    title: "Free tools for accountants and finance teams",
    description:
      "Free finance tools: GST, EMI, interest and margin calculators, invoice helpers and PDF utilities. Figures stay private in your browser.",
    intro: [
      "Check tax figures, loan schedules, margins and interest with the working shown, and prepare documents without another subscription.",
      "The numbers you enter are processed in your browser and are never sent to a server.",
    ],
    icon: Landmark,
  },
] as const satisfies readonly Audience[];

export type AudienceSlug = (typeof audiences)[number]["slug"];
