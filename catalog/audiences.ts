import {
  BriefcaseBusiness,
  ChartColumn,
  FlaskConical,
  Fuel,
  GraduationCap,
  Landmark,
  Megaphone,
  PenLine,
  PenTool,
  Presentation,
  Store,
  Terminal,
  UsersRound,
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
      "The everyday utilities you would otherwise search for mid-task: formatters, encoders, generators and converters that open instantly, with nothing to install.",
      "Every tool runs locally, so API responses, tokens and production data you paste in never leave your machine.",
    ],
    icon: Terminal,
    faq: [
      {
        question: "Why use a browser tool instead of a command-line utility?",
        answer:
          "For quick one-off jobs, a tab is faster than remembering flags or installing a package, and it works on any machine, including locked-down work laptops. Because the tools run locally, your data stays on your machine just as it would with a local script.",
      },
      {
        question: "Is it safe to paste production data?",
        answer:
          "Nothing you paste leaves your browser, and you can verify that in the Network tab. Still follow your team's policy on handling secrets and personal data.",
      },
      {
        question: "Can I suggest a developer tool?",
        answer:
          "Yes. Use Request a tool to email us what you need. Requests help decide what gets built next.",
      },
    ],
    featured: [
      "json-formatter",
      "jwt-decoder",
      "regex-tester",
      "curl-converter",
      "cron-expression-parser",
      "docker-run-to-compose",
      "hex-viewer",
    ],
  },
  {
    slug: "designers",
    name: "Designers",
    title: "Free tools for designers",
    description:
      "Free browser tools for designers: colors, contrast checks, gradients, type, layouts, SVG and icons. Fast, private and no sign-up needed.",
    intro: [
      "Build palettes, check contrast, shape gradients and shadows, set type and prepare icons. You get code to copy or files to save.",
      "Cut out logos, convert images and frame screenshots too. Everything is processed in your browser, so client work stays confidential.",
    ],
    icon: PenTool,
    faq: [
      {
        question: "Will the values work in my design app and CSS?",
        answer:
          "Yes. Tools output standard formats such as HEX, RGB, HSL and plain CSS that paste straight into a design file or stylesheet.",
      },
      {
        question: "Is client work kept confidential?",
        answer:
          "Yes. Images and colors are processed in your browser and never uploaded.",
      },
      {
        question: "Do I need to install a plugin?",
        answer:
          "No. The tools run in a browser tab next to whatever you design in, with nothing to install.",
      },
    ],
    featured: [
      "color-converter",
      "contrast-checker",
      "palette-generator",
      "gradient-generator",
      "svg-optimizer",
      "favicon-generator",
    ],
  },
  {
    slug: "students",
    name: "Students",
    title: "Free tools for students",
    description:
      "Free online tools for students: word counters, calculators, unit converters, PDF helpers and more. No sign-up needed, and they work on any device.",
    intro: [
      "Check essay word counts, cite your sources in APA, MLA, Chicago or Harvard style, work out your GPA, merge assignment PDFs and go through calculations with the steps shown.",
      "Everything works in the browser on a laptop or phone, with no account to create and nothing to install.",
    ],
    icon: GraduationCap,
    faq: [
      {
        question: "Are the tools really free for students?",
        answer:
          "Yes. Every tool is free to use, with no account, trial or sign-up.",
      },
      {
        question: "Can I use them on a phone or a school computer?",
        answer:
          "Yes. They work in any modern browser, including on Chromebooks and phones, with nothing to install.",
      },
      {
        question: "Is my assignment uploaded anywhere?",
        answer:
          "No. Essays, notes and files stay in your browser while you work on them, and nothing is kept once you close the tab, unless you ask a tool to remember it.",
      },
    ],
    featured: [
      "word-counter",
      "citation-generator",
      "gpa-calculator",
      "percentage-calculator",
      "cgpa-to-percentage-calculator",
      "attendance-calculator",
      "molar-mass-calculator",
      "chemical-equation-balancer",
      "merge-pdf",
      "compress-pdf-to-size",
      "compress-powerpoint",
      "audio-to-text",
    ],
  },
  {
    slug: "educators",
    name: "Educators",
    title: "Free tools for teachers and educators",
    description:
      "Free browser tools for teachers: count words, prepare documents, convert units and build classroom materials. Private, quick and free to share.",
    intro: [
      "Prepare handouts, check reading lengths, convert files, make a folder for every student, record your screen and build quick classroom examples without juggling software licences.",
      "Student work you paste in is processed on your device and never uploaded.",
    ],
    icon: Presentation,
    faq: [
      {
        question: "Can I recommend ToolRoom to my students?",
        answer:
          "Yes. There is no sign-up, so students don't have to create accounts or share personal details to use a tool.",
      },
      {
        question: "Do the tools work on school devices?",
        answer:
          "Yes. They run in any modern browser, including on Chromebooks, and need no installation, which helps where installing software is restricted.",
      },
      {
        question: "Is student work uploaded?",
        answer:
          "No. Essays, marks and other student data stay in the browser on the device being used.",
      },
    ],
    featured: [
      "word-counter",
      "random-picker",
      "countdown-timer",
      "periodic-table",
      "ocr-pdf",
      "pdf-pages-per-sheet",
      "kruti-dev-to-unicode",
      "bulk-folder-creator",
      "screen-recorder",
    ],
  },
  {
    slug: "writers",
    name: "Writers",
    title: "Free tools for writers and editors",
    description:
      "Free writing tools: word and character counters, case converters, text cleanup and comparison. Private by design, so your drafts stay yours.",
    intro: [
      "Hit word limits, fix letter case, clean pasted text, compare revisions, get an interview into text and take your name out of a document. Small tools that remove friction from writing and editing.",
      "Your drafts are never uploaded, which makes these tools safe for unpublished manuscripts and client copy.",
    ],
    icon: PenLine,
    faq: [
      {
        question: "How are words counted?",
        answer:
          "The word counter uses your browser's language rules rather than splitting on spaces, so punctuation on its own isn't a word and contractions count once. Its page explains the details.",
      },
      {
        question: "Are unpublished drafts safe?",
        answer:
          "Yes. Your text is processed in your browser and never uploaded, so manuscripts and client copy stay private.",
      },
      {
        question: "Can I check text against a character limit?",
        answer:
          "Yes. The character counter shows characters with and without spaces as you type, and can check your text against common limits such as an X post, a meta description or a Google Ads headline.",
      },
    ],
    featured: [
      "word-counter",
      "readability-checker",
      "google-snippet-preview",
      "title-case-converter",
      "character-counter",
      "thread-splitter",
      "text-cleaner",
      "pdf-to-word",
      "diff-checker",
      "office-metadata-remover",
      "audio-to-text",
    ],
  },
  {
    slug: "marketers",
    name: "Marketers",
    title: "Free tools for marketers",
    description:
      "Free marketing tools: social image and carousel makers, UTM links, character limits, ROAS and engagement rates. Quick, private and no sign-up.",
    intro: [
      "Fit copy to platform limits, build tracking links, resize images and videos for every channel and tidy up campaign data.",
      "Campaign plans and customer data stay in your browser rather than on a third-party server.",
    ],
    icon: Megaphone,
    faq: [
      {
        question: "Can I check copy against platform limits?",
        answer:
          "Yes. The counter shows words and characters as you type, so you can fit headlines, meta descriptions and posts to their limits.",
      },
      {
        question: "Do the tools connect to my ad or social accounts?",
        answer:
          "No. They never connect to any account. You prepare copy, links and images here, then publish them yourself.",
      },
      {
        question: "Is unreleased campaign copy uploaded?",
        answer:
          "No. Everything you enter is processed in your browser, so launch plans and client copy stay private.",
      },
    ],
    featured: [
      "ad-metrics-calculator",
      "search-console-analyzer",
      "google-snippet-preview",
      "utm-builder",
      "social-image-maker",
      "social-post-character-counter",
      "linkedin-carousel-maker",
      "social-image-resizer",
      "qr-code-generator",
      "ltv-cac-calculator",
      "extract-images-from-pdf",
      "video-compressor",
      "add-subtitles-to-video",
    ],
  },
  {
    slug: "lab-teams",
    name: "Lab and QC teams",
    title: "Free tools for labs and QC teams",
    description:
      "Free calculators for analysts, QC chemists and plant staff: solutions, titration, quality control and water tests, with the steps shown. Nothing is uploaded.",
    intro: [
      "The sums on the bench are simple, but they have to be right every time, also at the end of a long shift. These tools show the working, so a colleague can check it at a glance.",
      "Nothing you enter leaves your device. That matters when a formula or a result belongs to a client.",
    ],
    icon: FlaskConical,
    faq: [
      {
        question: "Do these tools replace our lab software or method?",
        answer:
          "No. They are quick calculators for planning and checking. Your approved method, your records and your licensed copy of the standard decide what you report.",
      },
      {
        question: "Can we use them on a computer without internet?",
        answer:
          "The page has to load once. After that the calculators work without a connection until you close the tab, because all sums are done on the device.",
      },
      {
        question: "Is client data safe here?",
        answer:
          "Figures and formulas stay in the browser. They are not sent to a server and not stored, so closing the tab removes them.",
      },
    ],
    featured: [
      "molarity-calculator",
      "acid-dilution-calculator",
      "titration-calculator",
      "calibration-curve-calculator",
      "buffer-calculator",
      "control-chart-maker",
    ],
  },
  {
    slug: "oil-and-gas-teams",
    name: "Oil and gas teams",
    title: "Free tools for oil and gas officers and staff",
    description:
      "Free tools for officers, field staff and contractors in oil and gas: chainage to GPS, KML and Excel, pig tracking, hydrotests, tank stock and fuel density.",
    intro: [
      "For the officer whose crew needs a point on the map, the engineer checking a contractor's file, and the sales officer standing on a plot. Each tool does one such job, without an account and without an app to install.",
      "The tools ask only for the figures that a sum needs, never for names of people, lines or sites, and nothing you enter leaves your device.",
    ],
    icon: Fuel,
    faq: [
      {
        question: "Can I open these tools on an office computer?",
        answer:
          "In most offices, yes. They are ordinary web pages with nothing to install. If your network blocks the site, ask your IT team, who can see in the browser that no data is sent.",
      },
      {
        question: "Are the tools made for one company or country?",
        answer:
          "No. They use general formulas and open file formats. Many examples come from India, where the makers work, and a tool that follows the rules of one country says so.",
      },
      {
        question: "What should I not enter?",
        answer:
          "Anything your organisation restricts, such as full pipeline routes or drawings of a site. No tool needs them. Two markers or a few figures are enough to get the answer.",
      },
    ],
    featured: [
      "chainage-calculator",
      "pig-tracking-calculator",
      "hydrotest-calculator",
      "kml-converter",
      "geotagged-photos-to-kml",
      "pipe-weight-calculator",
      "cathodic-protection-survey-checker",
      "tank-stock-calculator",
      "tank-lorry-shortage-calculator",
      "petrol-pump-stock-variation-calculator",
      "natural-gas-converter",
      "incident-rate-calculator",
      "contractor-bill-calculator",
      "psu-salary-calculator",
      "annular-volume-calculator",
      "fuel-density-calculator",
    ],
  },
  {
    slug: "small-business",
    name: "Small businesses",
    title: "Free tools for small businesses",
    description:
      "Free business tools for owners and freelancers: invoices in any currency, estimates, GST, VAT and sales tax, margins and receipts. Private and simple.",
    intro: [
      "Send an invoice in your own currency, work out margins and GST, VAT or sales tax, prepare documents, print barcode labels, open the files that customers send and handle the everyday admin of running a business without paying for another subscription.",
      "Prices, customer details and financial figures are processed in your browser and never stored by us.",
    ],
    icon: Store,
    featured: [
      "invoice-generator",
      "gst-invoice-generator",
      "estimate-generator",
      "margin-calculator",
      "gst-calculator",
      "landed-cost-calculator",
      "qr-code-generator",
      "google-review-qr-card",
      "whatsapp-link-generator",
      "sign-pdf",
      "shipping-label-cropper",
      "winmail-dat-opener",
    ],
    faq: [
      {
        question: "Can I use the tools for my business?",
        answer:
          "Yes. Every tool is free to use for personal and commercial work, with no account needed.",
      },
      {
        question: "Is customer and financial data uploaded?",
        answer:
          "No. Invoices, prices and customer details are processed in your browser and never sent to a server.",
      },
      {
        question: "Do these tools replace accounting software?",
        answer:
          "No. They are for quick jobs such as checking the tax, working out margins or making a one-off invoice. Keep your records in your usual software, and talk to an accountant for tax filing.",
      },
    ],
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
    featured: [
      "excel-to-csv",
      "csv-join",
      "csv-pivot-table",
      "pdf-to-excel",
      "mbox-viewer",
    ],
    faq: [
      {
        question: "Are my datasets uploaded?",
        answer:
          "No. Files are read and processed in your browser, so customer data and exports never leave your device.",
      },
      {
        question: "Will the output work with Excel and Google Sheets?",
        answer:
          "Yes. The converters produce standard CSV and JSON, which open in spreadsheets and most analysis tools.",
      },
      {
        question: "How large a file can I work with?",
        answer:
          "There is no upload limit, because nothing is uploaded. The practical limit is your device's memory, so very large files are best handled on a laptop or desktop.",
      },
    ],
  },
  {
    slug: "finance",
    name: "Accountants and finance",
    title: "Free tools for accountants and finance teams",
    description:
      "Free finance tools: tax, payroll, mortgage, interest and margin calculators for the US, UK, Canada, Australia, India and the EU. Private in your browser.",
    intro: [
      "Check tax figures, loan schedules, margins and interest with the working shown, and prepare documents without another subscription. Rules differ by country, so each country has its own calculators, with the date they were last checked.",
      "The numbers you enter are processed in your browser and are never sent to a server.",
    ],
    icon: Landmark,
    featured: [
      "gst-calculator",
      "eu-vat-calculator",
      "uk-employer-cost-calculator",
      "e-invoice-viewer",
      "mortgage-calculator",
      "tds-calculator",
      "gstin-validator",
      "pdf-to-excel",
      "split-pdf-by-text",
      "income-tax-calculator",
      "in-hand-salary-calculator",
      "emi-calculator",
    ],
    faq: [
      {
        question: "Are the figures I enter uploaded?",
        answer:
          "No. Amounts, rates and other figures are calculated in your browser and never sent to a server.",
      },
      {
        question: "Are the results financial advice?",
        answer:
          "No. Calculators use standard formulas to give you quick estimates for planning and checking. Talk to a qualified professional before making financial decisions.",
      },
      {
        question: "Which formulas do the calculators use?",
        answer:
          "Each calculator's page explains its formula and assumptions, so you can check the working yourself.",
      },
    ],
  },
  {
    slug: "hr-teams",
    name: "HR and office managers",
    title: "Free tools for HR and office managers",
    description:
      "Free HR tools: staff rotas, organisation charts, leave, overtime, take-home pay, salary slips, letters and gratuity. Employee data stays on your device.",
    intro: [
      "The sheets and sums behind a team: who works when, who reports to whom, what an offer pays out and what somebody is owed when they leave.",
      "Employee data deserves care. These tools read your lists in the browser and send nothing to a server, so you can use real names and real pay.",
    ],
    icon: UsersRound,
    featured: [
      "staff-rota-maker",
      "org-chart-maker",
      "pto-calculator",
      "working-days-calculator",
      "overtime-pay-calculator",
      "salary-slip-generator",
      "in-hand-salary-calculator",
      "offer-letter-generator",
      "timesheet-calculator",
    ],
    faq: [
      {
        question: "Is employee data uploaded anywhere?",
        answer:
          "No. Names, salaries and lists are handled in your browser. If you tick Remember on this device, the work is kept in that browser only, until you untick it.",
      },
      {
        question: "Do the tools follow the rules of my country?",
        answer:
          "Tools for one country say so in their name, such as UK holiday entitlement or US paycheck, and Indian ones follow the new labour codes. The page names the rule and when it was last checked. States and provinces can differ, so ask your adviser in special cases.",
      },
      {
        question: "Can they replace HR software?",
        answer:
          "For a small team, many of the monthly jobs, yes. They don't keep records, approve leave or run payroll, so a company with many employees will want a proper system.",
      },
    ],
  },
  {
    slug: "job-seekers",
    name: "Job seekers",
    title: "Free tools for job seekers",
    description:
      "Free tools for your job search: write a resume, compare it with the ad, work out your take-home pay and shrink files for upload forms. No account needed.",
    intro: [
      "From the first draft of a resume to the question of what an offer pays out each month, whether it says $28 an hour, £40,000 a year or 8 lakh CTC. These tools cover the parts of a job search that take an evening each, also the photo, the signature and the PDF that a form wants in an exact size.",
      "Your resume, salary and documents are personal. They are handled in your browser and never sent to a server, a recruiter or a mailing list.",
    ],
    icon: BriefcaseBusiness,
    featured: [
      "resume-builder",
      "resume-keyword-checker",
      "hourly-to-salary-calculator",
      "us-paycheck-calculator",
      "uk-take-home-pay-calculator",
      "in-hand-salary-calculator",
      "compress-pdf-to-size",
      "passport-photo-maker",
      "exam-photo-resizer",
      "typing-test",
      "merge-pdf",
      "email-signature-generator",
    ],
    faq: [
      {
        question: "Will recruiters see what I write here?",
        answer:
          "No. This isn't a job portal and there is no profile. Only you have the files, and you decide who gets them.",
      },
      {
        question: "The portal says my resume is too large. What can I do?",
        answer:
          "Shrink the PDF to the size that the form allows, such as 200 KB. A resume with real text and without pictures is usually far smaller than that already.",
      },
      {
        question: "How do I compare two job offers?",
        answer:
          "Look at what reaches your bank each month, not at the headline figure. There are take-home pay calculators for the US, UK, Canada and Australia, and in India the in-hand salary calculator puts two offers side by side.",
      },
    ],
  },
] as const satisfies readonly Audience[];

export type AudienceSlug = (typeof audiences)[number]["slug"];
