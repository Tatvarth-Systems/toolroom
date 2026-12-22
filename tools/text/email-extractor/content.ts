import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste text that contains email addresses, open a file, or copy part of a web page or an email and paste it in.",
    "Keep Remove duplicates on to list each address once, and choose the order: as found, A to Z or grouped by domain.",
    "Use Only with or Leave out to keep or drop addresses containing words such as a domain or noreply.",
    "Copy the list with the separator you need, or download it as a CSV with each address's domain and count.",
  ],
  sections: [
    {
      heading: "Find every address, wherever it is written",
      paragraphs: [
        "Email addresses turn up in email threads, signatures, exported contact lists, spreadsheets, web pages and PDFs, usually mixed with names, brackets and punctuation. The extractor finds each address and takes only the address: the angle brackets around `Meera <meera@example.com>`, the `mailto:` in a link and the full stop at the end of a sentence are left behind. Addresses in other scripts, such as `राम@उदाहरण.भारत`, are found too.",
        "When you copy part of a web page or an email and paste it here, the tool reads the page's HTML, so addresses hidden behind a link that only shows a name, such as Contact us, are found as well. Image names that look like addresses, such as `logo@2x.png`, are ignored. With Read name [at] site [dot] com on, addresses written out to avoid spam bots, like `vikram [at] example [dot] com` or `vikram (at) example.com`, are rebuilt and listed.",
      ],
    },
    {
      heading: "Duplicates, case and sorting",
      paragraphs: [
        "Email addresses are not case-sensitive in practice, so `Rahul.Verma@AcmeTraders.example` and `rahul.verma@acmetraders.example` are the same inbox. Remove duplicates counts them once regardless of case, and Lower case writes every address in small letters so the list looks consistent and matches other systems. The CSV download includes how many times each address appeared, which helps spot your most frequent correspondents in a long thread or export.",
        "As found keeps the order the addresses appear in. A to Z sorts them alphabetically, and By domain groups them by the part after the `@`, which makes it easy to see everyone from one company together. The summary says how many distinct domains the list covers.",
      ],
      table: {
        caption: "What the extractor does with common formats",
        head: ["Text", "Address found"],
        rows: [
          ["`Meera Iyer <Meera@Example.com>`", "`meera@example.com`"],
          ["`mailto:hello@acme.example?subject=Hi`", "`hello@acme.example`"],
          ["`write to sales@shop.example.`", "`sales@shop.example`"],
          ["`vikram [at] example [dot] com`", "`vikram@example.com`"],
          ["`logo@2x.png`", "Nothing: it's an image name"],
        ],
      },
    },
    {
      heading: "Filtering and using the list",
      paragraphs: [
        "Only with keeps addresses containing any of the words you type, separated by commas, such as `gmail.com, yahoo.com` or your client's domain. Leave out drops addresses containing words such as `noreply, support, example`. Choose Semicolons (Outlook) under Separate with to paste the list straight into the To or Bcc field of Outlook, or Commas for Gmail and most other email apps.",
        "Extracting addresses doesn't give you permission to email them. Only send marketing to people who agreed to hear from you, and follow the rules that apply to you, such as India's Digital Personal Data Protection Act or the GDPR. The extraction itself runs entirely in your browser, so the contacts you paste are never uploaded. To clean a list you already have, use [Remove Duplicate Lines](/tools/remove-duplicate-lines), and to pull out web links instead, use the [URL Extractor](/tools/url-extractor).",
      ],
    },
  ],
  useCases: [
    "Collecting the addresses from a long email thread to set up a group or a meeting invite.",
    "Pulling contact emails out of an exported spreadsheet, PDF or CRM report.",
    "Finding every address on a supplier or partner directory page you have open.",
    "Checking which email addresses appear in a document before sharing it.",
  ],
  faq: [
    {
      question: "How do I extract email addresses from text?",
      answer:
        "Paste the text into the box. Every address is listed on the right, once each, ready to copy or download as a CSV file.",
    },
    {
      question: "Can it find emails on a web page?",
      answer:
        "Yes. Select the page content, copy it and paste it here. The page's HTML is read, so addresses behind links that only show a name are found too.",
    },
    {
      question: "How do I paste the addresses into Outlook?",
      answer:
        "Choose Semicolons (Outlook) under Separate with, copy the result and paste it into the To or Bcc field. Outlook separates recipients with semicolons.",
    },
    {
      question: "Are the addresses I paste uploaded or stored?",
      answer:
        "No. Extraction happens in your browser and nothing is sent to a server, so it is safe to use with customer lists and internal email threads.",
    },
  ],
});
