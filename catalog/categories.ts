import {
  ArrowLeftRight,
  Briefcase,
  Calculator,
  Clapperboard,
  Clock,
  CodeXml,
  FileText,
  Image as ImageIcon,
  Megaphone,
  Palette,
  Sheet,
  ShieldCheck,
  Type,
} from "lucide-react";

import type { Category } from "./types";

/**
 * Every category ToolRoom plans to cover, in display order. A category only
 * appears in navigation, listings and the sitemap once it has a public tool,
 * so planned ones can live here early. Slugs are URLs: never rename one.
 */
export const categories = [
  {
    slug: "text",
    title: "Free text tools",
    name: "Text tools",
    shortName: "Text",
    description:
      "Free text tools to count words, change case, clean up and compare text. Everything runs in your browser, so your writing stays private.",
    intro: [
      "Count words and characters, change letter case, strip extra spaces, sort lines or compare two drafts. These text tools work on whatever you paste in and give you the result instantly.",
      "Nothing you type is uploaded. Each tool runs entirely in your browser, which makes them safe for unpublished drafts, client documents and anything else you would rather keep to yourself.",
    ],
    icon: Type,
    tone: "amber",
  },
  {
    slug: "developer",
    title: "Free developer tools",
    name: "Developer tools",
    shortName: "Developer",
    description:
      "Free developer tools to format JSON, encode and decode data, test regex and more. Runs locally in your browser with no uploads or sign-ups.",
    intro: [
      "Format and validate JSON, encode Base64 and URLs, decode JWTs, test regular expressions and generate UUIDs. These are the small utilities developers reach for a dozen times a day.",
      "Because every tool runs locally in your browser, you can paste API responses, tokens and config files without sending them to someone else's server.",
    ],
    icon: CodeXml,
    tone: "indigo",
  },
  {
    slug: "data",
    title: "Free data tools",
    name: "Data tools",
    shortName: "Data",
    description:
      "Free data tools to convert, clean and inspect CSV, JSON, XML and YAML files directly in your browser. No uploads, no limits, no sign-up.",
    intro: [
      "Convert between CSV, JSON, XML and YAML, preview spreadsheets, remove duplicate rows and reshape data for the next tool in your workflow.",
      "Files are read by your browser and never leave your device, so you can work with customer lists, exports and reports without privacy worries.",
    ],
    icon: Sheet,
    tone: "emerald",
  },
  {
    slug: "image",
    title: "Free image tools",
    name: "Image tools",
    shortName: "Image",
    description:
      "Free image tools to resize, compress, crop and convert photos in your browser. Your images never leave your device and there are no watermarks.",
    intro: [
      "Resize, compress, crop and convert images between PNG, JPEG and WebP. Prepare photos for websites, forms and social media in seconds.",
      "Images are processed by your own browser, not uploaded to a server, so personal photos and confidential screenshots stay on your device.",
    ],
    icon: ImageIcon,
    tone: "sky",
  },
  {
    slug: "pdf",
    title: "Free PDF tools",
    name: "PDF tools",
    shortName: "PDF",
    description:
      "Free PDF tools to merge, split, compress and convert PDF files in your browser. Private by design: your documents are never uploaded.",
    intro: [
      "Merge, split, reorder, compress and convert PDF files without installing anything. Handy for applications, invoices, scanned documents and reports.",
      "Your PDFs are processed locally in your browser. They are never uploaded, which matters when the document holds IDs, contracts or financial details.",
    ],
    icon: FileText,
    tone: "rose",
  },
  {
    slug: "design",
    title: "Free design tools",
    name: "Design tools",
    shortName: "Design",
    description:
      "Free design tools for colors, gradients, palettes, contrast checks and CSS snippets. Quick utilities for designers that run in your browser.",
    intro: [
      "Pick and convert colors, build palettes and gradients, check contrast for accessibility and generate CSS for shadows and borders.",
      "Each tool gives you copy-ready values, so you can move straight from exploring an idea to using it in your design file or stylesheet.",
    ],
    icon: Palette,
    tone: "fuchsia",
  },
  {
    slug: "calculators",
    title: "Free online calculators",
    name: "Calculators",
    shortName: "Calculators",
    description:
      "Free online calculators for percentages, loans, EMIs, GST, age, BMI and everyday math. Clear results with the working shown, right in your browser.",
    intro: [
      "Percentages, EMIs, GST, compound interest, age, BMI and more. These calculators show how the answer is worked out, not just the final number.",
      "All calculations happen in your browser, so the figures you enter, from salaries to loan amounts, stay private.",
    ],
    icon: Calculator,
    tone: "orange",
  },
  {
    slug: "converters",
    title: "Free unit converters",
    name: "Unit converters",
    shortName: "Converters",
    description:
      "Free unit converters for length, weight, temperature, area, speed, data size and more. Fast, accurate conversions that work offline in your browser.",
    intro: [
      "Convert length, weight, temperature, area, volume, speed and data sizes between metric and imperial units with precise results.",
      "The converters run in your browser and keep working even if your connection drops, which is useful in workshops, kitchens and classrooms.",
    ],
    icon: ArrowLeftRight,
    tone: "teal",
  },
  {
    slug: "time",
    title: "Free date and time tools",
    name: "Date and time tools",
    shortName: "Date & time",
    description:
      "Free date and time tools: date differences, time zone conversion, Unix timestamps, countdowns and more. Instant results in your browser.",
    intro: [
      "Find the days between two dates, convert time zones, turn Unix timestamps into readable dates and plan deadlines.",
      "Every calculation uses your device's clock and runs locally, so results are instant and nothing is sent anywhere.",
    ],
    icon: Clock,
    tone: "lime",
  },
  {
    slug: "security",
    title: "Free security and privacy tools",
    name: "Security and privacy tools",
    shortName: "Security",
    description:
      "Free security tools to generate strong passwords, create hashes and check password strength. Generated locally, never sent or stored anywhere.",
    intro: [
      "Generate strong passwords and passphrases, create SHA hashes and check how secure a password is. Built for people who care where their secrets go.",
      "Passwords and hashes are generated in your browser with its built-in cryptography and are never transmitted, logged or stored.",
    ],
    icon: ShieldCheck,
    tone: "violet",
  },
  {
    slug: "business",
    title: "Free business tools",
    name: "Business tools",
    shortName: "Business",
    description:
      "Free business tools for invoices, GST, margins, pricing and everyday paperwork. Built for freelancers and small businesses, private in your browser.",
    intro: [
      "Work out margins and markups, calculate GST, draft simple invoices and handle the small calculations that come with running a business.",
      "Your numbers never leave your browser, so you can work with real client and pricing data without exposing it.",
    ],
    icon: Briefcase,
    tone: "stone",
  },
  {
    slug: "social",
    title: "Free social media tools",
    name: "Social media tools",
    shortName: "Social",
    description:
      "Free social media tools to count characters, format posts, plan hashtags and preview content. Write better posts with quick in-browser helpers.",
    intro: [
      "Check post lengths against each platform's limits, format text, plan hashtags and preview how your content will look before you publish.",
      "The tools run in your browser with no account to connect, so drafts stay private until you choose to post them.",
    ],
    icon: Megaphone,
    tone: "rose",
  },
  {
    slug: "media",
    title: "Free audio and video tools",
    name: "Audio and video tools",
    shortName: "Media",
    description:
      "Free audio and video tools to trim, convert and inspect media files in your browser. No uploads, no watermarks and no file-size paywalls.",
    intro: [
      "Trim audio, convert formats, extract frames and inspect media details without installing an editor.",
      "Media files are processed on your device, so large recordings never have to be uploaded and private clips stay private.",
    ],
    icon: Clapperboard,
    tone: "sky",
  },
] as const satisfies readonly Category[];

export type CategorySlug = (typeof categories)[number]["slug"];
