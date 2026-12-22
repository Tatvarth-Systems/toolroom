import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your CSV or drop the file. Press Sample to see a deliberately messy example.",
    "Under Every cell, choose the general fixes: trimming, repeated spaces, invisible characters, empty rows and columns.",
    "Use Find and replace for one-off fixes, such as turning `n/a` into an empty cell, in one column or all of them.",
    "In the Columns table, choose how to standardise each column: case for names, plain numbers for amounts, ISO dates, or digits-only phones.",
    "Read the summary of what changed, check the preview, then copy or download the clean file.",
  ],
  sections: [
    {
      heading: "Why imports fail on data that looks fine",
      paragraphs: [
        "Most import errors aren't caused by wrong data but by invisible differences. A space at the end of `Delhi ` makes it a different city from `Delhi`. A non-breaking space copied from a web page or a zero-width character pasted from a chat app looks like nothing on screen but breaks matching, lookups and duplicate checks. Amounts written as `₹1,23,456.50` and dates written as `31/01/2026` are clear to people but are text to most databases, which want `123456.5` and `2026-01-31`.",
        "This cleaner fixes those problems in one pass and tells you exactly how many cells each step changed, so you know what happened to your data instead of trusting a black box.",
      ],
    },
    {
      heading: "Fixes for every cell",
      paragraphs: [
        "Trim spaces at the ends and Collapse repeated spaces handle hand-typed and copy-pasted text. Remove invisible characters deletes zero-width spaces, soft hyphens and control characters, and turns non-breaking and other unusual spaces into ordinary ones. Straight quotes and dashes changes curly quotes, as added by Word and phones, into plain `'` and `\"`, and long dashes into hyphens, which some systems reject.",
        "Remove empty rows drops rows with nothing in them, a common leftover from spreadsheets. Remove empty columns drops columns that have a header but no data in any row. Headers are tidied with the same fixes, which helps when a column called ` Email` won't match `Email` in another system.",
      ],
    },
    {
      heading: "Standardise columns",
      paragraphs: [
        "The Columns table lets you choose a treatment for each column separately. Text can be changed to upper case, lower case, title case for names and cities, or sentence case. Amounts become plain numbers: currency signs such as ₹, Rs, $ and € are removed, both Indian lakh grouping and international grouping are understood, and amounts in brackets become negative. PIN codes and IDs with leading zeros are left alone rather than turned into the wrong number.",
        "Dates become ISO dates such as `2026-01-31`, read from forms like `31/01/2026`, `1-Feb-26`, `Feb 3, 2026` and `Tuesday, 3 February 2026`, with times kept when present. Choose whether dates like `05/04/2026` mean 5 April or May 4. Phones become digits only, keeping a leading `+`, which suits SMS and WhatsApp tools.",
      ],
      table: {
        caption: "Column treatments and examples",
        head: ["Treatment", "Before", "After"],
        rows: [
          ["Title Case", "`asha   RAO`", "`Asha Rao`"],
          ["Plain number", "`₹1,23,456.50`", "`123456.5`"],
          ["Date as YYYY-MM-DD", "`1-Feb-26`", "`2026-02-01`"],
          ["Phone: digits only", "`+91 98450-12345`", "`+919845012345`"],
        ],
      },
    },
    {
      heading: "Nothing is changed silently",
      paragraphs: [
        "Values that can't be converted, such as `n/a` in an amount column or `soon` in a date column, are left exactly as they were and listed with examples, so you can fix them by hand or with Find and replace. Find and replace works on plain text by default; tick Regular expression for patterns, where `$1` in the replacement inserts a captured group.",
        "Your file is cleaned in the browser and never uploaded. Once it's clean, [Remove Duplicate Rows](/tools/remove-duplicate-rows) will catch far more duplicates than before, and the [CSV Validator](/tools/csv-validator) can confirm the structure is sound before you import it.",
      ],
    },
  ],
  useCases: [
    "Preparing a customer or product list for import into an online store, CRM or accounting app.",
    "Turning amounts with ₹ signs and lakh commas into numbers a database can sum.",
    "Converting mixed date formats from several branches into one standard format.",
    "Fixing names typed in capitals or lower case before printing certificates or labels.",
    "Removing hidden characters that make lookups and VLOOKUPs fail.",
  ],
  faq: [
    {
      question: "How do I remove spaces from a CSV file?",
      answer:
        "Paste or open the file. Trim spaces at the ends and Collapse repeated spaces are on by default, so the cleaned file is ready immediately. Spaces inside values are kept, just reduced to one.",
    },
    {
      question: "How do I convert all dates to YYYY-MM-DD?",
      answer:
        "In the Columns table, set the date column to Date as YYYY-MM-DD and choose whether your dates are written day first or month first. Values that aren't dates are left alone and listed.",
    },
    {
      question: "Can it remove ₹ signs and commas from amounts?",
      answer:
        "Yes. Set the amount column to Plain number. Currency signs and grouping commas, Indian or international, are removed, so ₹1,23,456.50 becomes 123456.5.",
    },
    {
      question: "What are invisible characters and why remove them?",
      answer:
        "Characters such as zero-width spaces and non-breaking spaces come in when text is copied from web pages, PDFs or chat apps. They look like nothing but stop values from matching.",
    },
    {
      question: "Will it change data I didn't ask it to?",
      answer:
        "No. Only the steps you switch on are applied, the summary counts every change, and values a column treatment can't convert are left as they were.",
    },
  ],
});
