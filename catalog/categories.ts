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
 * Every category ToolRoom covers, in display order, each split into groups.
 * Every category and group has a page from day one: live tools are listed,
 * planned ones (catalog/planned.ts) show as "Coming soon".
 * Category and group slugs are URLs: never rename one.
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
    groups: [
      {
        slug: "counters",
        name: "Counters",
        title: "Word and character counters",
        description:
          "Free word, character, sentence and line counters with reading time. Check essays, posts and copy against limits, privately in your browser.",
        intro: [
          "Count words, characters, sentences, paragraphs and lines, and see how long a text takes to read. Useful for essays with word limits, meta descriptions, ad copy and anything else that has to fit.",
        ],
      },
      {
        slug: "case-and-cleanup",
        name: "Case and cleanup",
        title: "Case converters and text cleanup",
        description:
          "Change text to upper, lower, title or sentence case, remove extra spaces and line breaks, and tidy pasted text. Free and private in your browser.",
        intro: [
          "Fix letter case, strip double spaces, remove line breaks and clean up text pasted from PDFs, emails and spreadsheets so it is ready to use.",
        ],
      },
      {
        slug: "compare-and-sort",
        name: "Compare and sort",
        title: "Compare, sort and deduplicate text",
        description:
          "Compare two texts side by side, sort lines alphabetically and remove duplicate lines. Fast, free text utilities that run in your browser.",
        intro: [
          "See exactly what changed between two drafts, put lists in order and remove repeated lines. Handy for editing, data clean-up and reviewing revisions.",
        ],
      },
      {
        slug: "generators",
        name: "Generators",
        title: "Text generators",
        description:
          "Generate placeholder text, random words and slugs for designs, tests and drafts. Free text generators that work instantly in your browser.",
        intro: [
          "Create lorem ipsum, random words and URL slugs when you need filler content for a layout, sample data for a test or a clean URL for a page.",
        ],
      },
    ],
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
    groups: [
      {
        slug: "formatters",
        name: "Formatters and validators",
        title: "Code formatters and validators",
        description:
          "Format, validate and minify JSON, XML, SQL, HTML and CSS. Free code formatters that run locally, so your data and code never leave your browser.",
        intro: [
          "Beautify unreadable payloads, validate syntax with errors pinned to the line, and minify code for production. Paste in API responses and config files without sending them to a server.",
        ],
      },
      {
        slug: "encoders",
        name: "Encoders and decoders",
        title: "Encoders and decoders",
        description:
          "Encode and decode Base64, URLs, HTML entities and JWTs. Free developer encoders that run in your browser, so tokens and secrets stay private.",
        intro: [
          "Convert data between encodings, inspect JSON Web Tokens and escape strings for URLs and HTML. Tokens you paste are decoded on your device and never transmitted.",
        ],
      },
      {
        slug: "generators",
        name: "Generators",
        title: "Developer generators",
        description:
          "Generate UUIDs, random strings, placeholder data and more for development and testing. Free generators using your browser's secure randomness.",
        intro: [
          "Create UUIDs, random strings and test data on demand. Values are generated by your browser's built-in cryptography and are not stored or sent anywhere.",
        ],
      },
      {
        slug: "testers",
        name: "Testers and debuggers",
        title: "Regex, cron and code testers",
        description:
          "Test regular expressions, read cron schedules and debug strings with instant feedback. Free developer testers that run locally in your browser.",
        intro: [
          "Try a regular expression against sample text, translate a cron expression into plain English and inspect tricky strings, all with results that update as you type.",
        ],
      },
      {
        slug: "web",
        name: "Web and HTTP",
        title: "Web and HTTP developer tools",
        description:
          "Parse URLs, inspect user agents, look up HTTP status codes and build query strings. Free web developer utilities that run in your browser.",
        intro: [
          "Break URLs into their parts, decode query strings, look up what an HTTP status code means and understand a user-agent string, without leaving the browser tab you are debugging in.",
        ],
      },
    ],
  },
  {
    slug: "data",
    title: "Free data tools",
    name: "Data tools",
    shortName: "Data",
    description:
      "Free data tools to convert, clean and inspect CSV, JSON, XML and YAML files directly in your browser. No uploads and no sign-up.",
    intro: [
      "Convert between CSV, JSON, XML and YAML, preview spreadsheets, remove duplicate rows and reshape data for the next tool in your workflow.",
      "Files are read by your browser and never leave your device, so you can work with customer lists, exports and reports without privacy worries.",
    ],
    icon: Sheet,
    tone: "emerald",
    groups: [
      {
        slug: "converters",
        name: "Format converters",
        title: "CSV, JSON, XML and YAML converters",
        description:
          "Convert data between CSV, JSON, XML and YAML in your browser. Free data format converters with no uploads, so your files stay on your device.",
        intro: [
          "Move data between formats for imports, APIs and spreadsheets. Files are read locally by your browser, which makes these converters safe for exports that contain personal data.",
        ],
      },
      {
        slug: "cleanup",
        name: "Cleanup",
        title: "Data cleanup tools",
        description:
          "Remove duplicate rows, trim whitespace, split and merge columns in CSV data. Free data cleanup tools that run privately in your browser.",
        intro: [
          "Tidy messy exports before you import them elsewhere: remove duplicates, fix spacing and reshape columns without opening a spreadsheet program.",
        ],
      },
      {
        slug: "viewers",
        name: "Viewers",
        title: "CSV and JSON viewers",
        description:
          "Open and explore CSV and JSON files as readable tables and trees. Free data viewers that work in your browser without uploading your files.",
        intro: [
          "Inspect large CSV and JSON files as sortable tables or collapsible trees, so you can understand a dataset before you work with it.",
        ],
      },
    ],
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
    groups: [
      {
        slug: "resize-and-crop",
        name: "Resize and crop",
        title: "Resize and crop images online",
        description:
          "Resize images to exact pixel sizes, crop to common aspect ratios and prepare photos for forms and websites. Free, private and in your browser.",
        intro: [
          "Get an image to the exact dimensions a form, website or platform asks for, or crop it to a standard ratio, without installing an editor.",
        ],
      },
      {
        slug: "compress",
        name: "Compress",
        title: "Compress images online",
        description:
          "Reduce JPEG, PNG and WebP file sizes while keeping quality you choose. Free image compression in your browser, with no uploads or watermarks.",
        intro: [
          "Shrink images for faster web pages, email attachments and upload limits. Compression happens on your device, so private photos are never sent anywhere.",
        ],
      },
      {
        slug: "convert",
        name: "Convert",
        title: "Image format converters",
        description:
          "Convert images between PNG, JPEG, WebP and more in your browser. Free image converters with no uploads, no sign-up and no watermarks.",
        intro: [
          "Change an image's format for compatibility, transparency or smaller files. Convert one image or a batch without sending them to a server.",
        ],
      },
      {
        slug: "edit",
        name: "Edit",
        title: "Simple image editing tools",
        description:
          "Rotate, flip, blur and add watermarks to images in your browser. Free, quick image edits without installing software or uploading photos.",
        intro: [
          "Make quick fixes such as rotating, flipping, blurring sensitive details or adding a watermark, right in the browser.",
        ],
      },
    ],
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
    groups: [
      {
        slug: "organize",
        name: "Merge and organise",
        title: "Merge, split and organise PDFs",
        description:
          "Merge PDFs, split pages, reorder, rotate and delete pages in your browser. Free PDF organiser tools that never upload your documents.",
        intro: [
          "Combine documents into one file, pull out the pages you need and put them in the right order, all without your PDF leaving your device.",
        ],
      },
      {
        slug: "compress",
        name: "Compress",
        title: "Compress PDF files online",
        description:
          "Make PDF files smaller for email and upload limits. Free PDF compression that runs in your browser, so your documents stay private.",
        intro: [
          "Reduce PDF size to get under portal and email attachment limits. Documents are processed locally and are never uploaded.",
        ],
      },
      {
        slug: "convert",
        name: "Convert",
        title: "PDF converters",
        description:
          "Convert PDFs to images and images to PDF in your browser. Free PDF converters with no uploads, no sign-up and no watermarks.",
        intro: [
          "Turn scans and photos into a PDF, or export PDF pages as images, without sending your files to a conversion server.",
        ],
      },
      {
        slug: "edit",
        name: "Edit",
        title: "Edit PDF files online",
        description:
          "Add page numbers, watermarks and text to PDFs, or fill in forms, in your browser. Free PDF editing tools that keep documents on your device.",
        intro: [
          "Make small changes to a PDF, such as numbering pages or stamping a watermark, without paying for desktop software.",
        ],
      },
    ],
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
    groups: [
      {
        slug: "color",
        name: "Color",
        title: "Color pickers, converters and palettes",
        description:
          "Convert HEX, RGB and HSL, build color palettes and check contrast for accessibility. Free color tools with copy-ready values for designers.",
        intro: [
          "Pick colors, convert between formats, generate harmonious palettes and make sure text meets WCAG contrast guidelines.",
        ],
      },
      {
        slug: "css",
        name: "CSS generators",
        title: "CSS generators",
        description:
          "Generate CSS for gradients, shadows, borders and layouts with a live preview. Free CSS generators that give you copy-ready code.",
        intro: [
          "Design gradients, box shadows and rounded corners visually, then copy the CSS straight into your stylesheet.",
        ],
      },
      {
        slug: "typography",
        name: "Typography",
        title: "Typography tools",
        description:
          "Build type scales, convert px to rem and preview font pairings. Free typography tools for designers and front-end developers.",
        intro: [
          "Set up consistent type scales, convert units for responsive CSS and try font combinations before committing to them.",
        ],
      },
    ],
  },
  {
    slug: "calculators",
    title: "Free online calculators",
    name: "Calculators",
    shortName: "Calculators",
    description:
      "Free online calculators for percentages, loans, EMIs, age, BMI and everyday math. Clear results with the working shown, right in your browser.",
    intro: [
      "Percentages, EMIs, compound interest, age, BMI and more. These calculators show how the answer is worked out, not just the final number.",
      "All calculations happen in your browser, so the figures you enter, from salaries to loan amounts, stay private.",
    ],
    icon: Calculator,
    tone: "orange",
    groups: [
      {
        slug: "math",
        name: "Math",
        title: "Math calculators",
        description:
          "Percentage, fraction, ratio and average calculators with the working shown. Free math calculators that run instantly in your browser.",
        intro: [
          "Work out percentages, fractions, ratios and averages, with each step shown so you can check the method as well as the answer.",
        ],
      },
      {
        slug: "finance",
        name: "Finance",
        title: "Loan, EMI and interest calculators",
        description:
          "Calculate EMIs, loan repayments, compound interest and SIP returns with clear breakdowns. Free finance calculators that keep your figures private.",
        intro: [
          "Plan loans and savings with repayment schedules and growth breakdowns. The numbers you enter stay in your browser.",
        ],
      },
      {
        slug: "health",
        name: "Health",
        title: "Health and fitness calculators",
        description:
          "BMI, BMR, calorie and water intake calculators with plain-language results. Free health calculators that run privately in your browser.",
        intro: [
          "Get quick estimates for body mass index, daily calories and more. These are general estimates, not medical advice.",
        ],
      },
      {
        slug: "everyday",
        name: "Everyday",
        title: "Everyday calculators",
        description:
          "Age, tip, discount and split-the-bill calculators for daily life. Free, fast calculators that work on any device in your browser.",
        intro: [
          "The small sums that come up every day, from splitting a bill to working out a sale price, answered in seconds.",
        ],
      },
    ],
  },
  {
    slug: "converters",
    title: "Free unit converters",
    name: "Unit converters",
    shortName: "Converters",
    description:
      "Free unit converters for length, weight, temperature, area, speed, data size and more. Fast, accurate conversions in your browser.",
    intro: [
      "Convert length, weight, temperature, area, volume, speed and data sizes between metric and imperial units with precise results.",
      "Conversions are worked out in your browser as you type, with no waiting on a server, which is handy in workshops, kitchens and classrooms.",
    ],
    icon: ArrowLeftRight,
    tone: "teal",
    groups: [
      {
        slug: "everyday",
        name: "Everyday units",
        title: "Length, weight and temperature converters",
        description:
          "Convert length, weight, volume, area and temperature between metric and imperial units. Free, precise unit converters in your browser.",
        intro: [
          "Switch between centimetres and inches, kilograms and pounds, Celsius and Fahrenheit, and other everyday units.",
        ],
      },
      {
        slug: "science",
        name: "Science and engineering",
        title: "Science and engineering unit converters",
        description:
          "Convert pressure, energy, power, force and speed units with precise results. Free engineering unit converters that run in your browser.",
        intro: [
          "Precise conversions for the units used in physics, engineering and the trades, with results you can copy.",
        ],
      },
      {
        slug: "digital",
        name: "Digital",
        title: "Data size and number base converters",
        description:
          "Convert bytes, KB, MB, GB and bits, and switch numbers between binary, decimal and hex. Free digital unit converters in your browser.",
        intro: [
          "Translate file sizes and bandwidth units correctly, including the difference between KB and KiB, and convert numbers between bases.",
        ],
      },
    ],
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
    groups: [
      {
        slug: "dates",
        name: "Date calculators",
        title: "Date calculators",
        description:
          "Count the days between dates, add or subtract days and find working days. Free date calculators that give instant results in your browser.",
        intro: [
          "Plan deadlines, notice periods and schedules by counting days, weeks and working days between any two dates.",
        ],
      },
      {
        slug: "time-zones",
        name: "Time zones",
        title: "Time zone converters",
        description:
          "Convert times between time zones and plan meetings across cities. Free time zone tools that use your device's clock and run in your browser.",
        intro: [
          "Find the right time for a call across continents, and see what time it is anywhere, with daylight saving handled for you.",
        ],
      },
      {
        slug: "timestamps",
        name: "Timestamps",
        title: "Unix timestamp and date format tools",
        description:
          "Convert Unix timestamps to readable dates and back, and format dates in ISO 8601 and other formats. Free developer-friendly time tools.",
        intro: [
          "Turn epoch seconds and milliseconds into human-readable dates, and produce correctly formatted date strings for code and data.",
        ],
      },
      {
        slug: "timers",
        name: "Timers",
        title: "Online timers and countdowns",
        description:
          "Countdown timers, stopwatches and Pomodoro timers that run in your browser tab. Free, simple and with no sign-up.",
        intro: [
          "Keep time for focus sessions, classes and presentations with simple timers that work in any browser.",
        ],
      },
    ],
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
    groups: [
      {
        slug: "passwords",
        name: "Passwords",
        title: "Password generators and checkers",
        description:
          "Generate strong passwords and passphrases and check password strength. Free password tools that run locally and never send what you type.",
        intro: [
          "Create random passwords and memorable passphrases with your browser's secure random generator, and see how long a password would take to crack.",
        ],
      },
      {
        slug: "hashing",
        name: "Hashes and checksums",
        title: "Hash generators and checksum tools",
        description:
          "Generate SHA-256, SHA-1 and other hashes for text and files, and verify checksums. Free hashing tools that run privately in your browser.",
        intro: [
          "Hash text and files to verify downloads or compare data. Files are hashed on your device and are never uploaded.",
        ],
      },
      {
        slug: "encryption",
        name: "Encryption",
        title: "Encryption and privacy tools",
        description:
          "Encrypt and decrypt text with a password, and strip hidden metadata from files. Free privacy tools that do all their work in your browser.",
        intro: [
          "Protect text with strong encryption and remove metadata that can reveal more than you intended, without trusting a server with the original.",
        ],
      },
    ],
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
    groups: [
      {
        slug: "invoicing",
        name: "Invoices and documents",
        title: "Invoice and quotation generators",
        description:
          "Create clean invoices, quotations and receipts and download them as PDF. Free invoicing tools for freelancers that keep client data private.",
        intro: [
          "Produce professional-looking invoices and quotes without an accounting subscription. Client details stay in your browser.",
        ],
      },
      {
        slug: "tax",
        name: "Tax",
        title: "GST and tax calculators",
        description:
          "Calculate GST inclusive and exclusive amounts, TDS and other tax figures with the working shown. Free business tax calculators in your browser.",
        intro: [
          "Add or remove GST from a price, split CGST and SGST, and check tax figures before they go on an invoice.",
        ],
      },
      {
        slug: "pricing",
        name: "Pricing and margins",
        title: "Pricing, margin and markup calculators",
        description:
          "Work out profit margins, markups, break-even points and discounts. Free pricing calculators for small businesses and freelancers.",
        intro: [
          "Set prices with confidence by seeing margin, markup and break-even side by side.",
        ],
      },
    ],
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
    groups: [
      {
        slug: "writing",
        name: "Post writing",
        title: "Social media post writing tools",
        description:
          "Check character limits for every platform, add line breaks and format posts before publishing. Free social writing helpers in your browser.",
        intro: [
          "Draft posts that fit each platform's limits and formatting rules, and see exactly how much room you have left.",
        ],
      },
      {
        slug: "links",
        name: "Links and tracking",
        title: "UTM builders and link tools",
        description:
          "Build UTM tracking links, clean messy URLs and generate QR codes for campaigns. Free marketing link tools that run in your browser.",
        intro: [
          "Tag campaign links consistently so analytics stay clean, and turn links into QR codes for print and events.",
        ],
      },
      {
        slug: "previews",
        name: "Previews and sizes",
        title: "Social image sizes and link previews",
        description:
          "Check the right image sizes for each platform and preview how links will look when shared. Free social media preview tools.",
        intro: [
          "Get image dimensions right for every platform and check a page's share preview before you post it.",
        ],
      },
    ],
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
    groups: [
      {
        slug: "audio",
        name: "Audio",
        title: "Audio tools",
        description:
          "Trim, convert and inspect audio files in your browser. Free audio tools with no uploads, so recordings stay on your device.",
        intro: [
          "Cut clips, change formats and check audio details without installing an editor or uploading your recordings.",
        ],
      },
      {
        slug: "video",
        name: "Video",
        title: "Video tools",
        description:
          "Trim videos, extract frames and convert clips to GIF in your browser. Free video tools with no uploads and no watermarks.",
        intro: [
          "Make quick video edits and grab stills from footage, processed on your own device rather than a server.",
        ],
      },
    ],
  },
] as const satisfies readonly Category[];

type CategoryEntry = (typeof categories)[number];

export type CategorySlug = CategoryEntry["slug"];

/** The group slugs that belong to a category, e.g. GroupSlug<"text"> is "counters" | "case-and-cleanup" | … */
export type GroupSlug<C extends CategorySlug = CategorySlug> = Extract<
  CategoryEntry,
  { slug: C }
>["groups"][number]["slug"];
