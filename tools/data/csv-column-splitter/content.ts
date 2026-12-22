import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your CSV or drop a file. Press Sample to try it with names and addresses.",
    "Pick the column to split.",
    "Choose how: at a separator such as a comma, a full name into its parts, or at fixed character positions.",
    "Decide whether to keep the original column next to the new ones.",
    "Check the preview, then copy or download the result.",
  ],
  sections: [
    {
      heading: "Text to Columns without a spreadsheet",
      paragraphs: [
        "Data often arrives with several things packed into one cell: an address with street, city and state; a full name where a form needs first and last name; a code such as a vehicle number where each part means something. Excel's Text to Columns can split them, but it overwrites the columns to the right, asks a lot of questions and isn't available on every device. This splitter does the same job in your browser, inserts the new columns in place, and leaves the rest of the table untouched.",
      ],
    },
    {
      heading: "Three ways to split",
      paragraphs: [
        "At a separator splits wherever a character or piece of text appears: a comma in an address, a hyphen in a code, a slash in a date, or `@` to separate an email's user name from its domain. Split at every separator, or only at the first or the last one, which is handy for an address where only the final part is the state. You get as many columns as the longest value needs, and spaces around each part are trimmed.",
        "Full name splits names into first, middle and last name, using the first word as the first name and the last word as the last name. Titles such as Mr, Mrs, Dr, Prof, Shri, Smt and Kumari go into a Title column, and Title and Middle name columns only appear when some row has one.",
        "At positions cuts after a given number of characters, for fixed-format codes. `MH12AB1234` cut after 2, 4 and 6 gives `MH`, `12`, `AB` and `1234`.",
      ],
      table: {
        caption: "Examples of each method",
        head: ["Method", "Before", "After"],
        rows: [
          [
            "Separator: comma",
            "`Baner, Pune, Maharashtra`",
            "`Baner` · `Pune` · `Maharashtra`",
          ],
          [
            "Separator: comma, last only",
            "`12 MG Road, Bengaluru, Karnataka`",
            "`12 MG Road, Bengaluru` · `Karnataka`",
          ],
          ["Full name", "`Dr. Asha K. Rao`", "`Dr.` · `Asha` · `K.` · `Rao`"],
          ["Positions 2, 4", "`KA05MN`", "`KA` · `05` · `MN`"],
        ],
      },
    },
    {
      heading: "Names are tricky, so check them",
      paragraphs: [
        "No rule splits every name correctly. Many Indian names have no surname, some use initials first, as in `K. Ravi`, and some family names have two words. The full name method follows the most common pattern and shows you the result before you download it, so scan the preview for rows that need a manual fix.",
        "For advanced cases, choose Other… as the separator and tick Regular expression: `\\d+` splits wherever there are digits, and `\\s*[,;]\\s*` splits on commas or semicolons with any spaces around them.",
      ],
    },
    {
      heading: "Keep the rest of your data intact",
      paragraphs: [
        "Every other column stays where it was, and the new columns are named after the original, such as `address 1`, `address 2` and `address 3`, so you can rename them afterwards with the [CSV Column Editor](/tools/csv-column-editor). Tick Keep original column to keep the unsplit value alongside the parts. Everything runs in your browser, so the file is never uploaded.",
      ],
    },
  ],
  useCases: [
    "Splitting full names into first and last name for a CRM or email tool import.",
    "Separating city and state out of a single address column for reports by region.",
    "Breaking product or vehicle codes into their meaningful parts.",
    "Splitting email addresses to group contacts by company domain.",
  ],
  faq: [
    {
      question: "How do I split a full name into first and last name?",
      answer:
        "Choose the name column and Full name. The first word becomes the first name and the last word the last name, with middle names and titles such as Dr or Smt in their own columns.",
    },
    {
      question: "How do I split a column by comma?",
      answer:
        "Pick the column, choose At a separator and Comma. Each part goes into its own column, as many as the longest value needs, with spaces trimmed.",
    },
    {
      question: "Will splitting overwrite my other columns?",
      answer:
        "No. Unlike Excel's Text to Columns, the new columns are inserted in place of the one you split and every other column moves along, so nothing is overwritten.",
    },
    {
      question: "Can I split at the last comma only?",
      answer:
        "Yes. Set Split at to Last only. Everything before the last comma stays together and the rest goes into a second column, which suits addresses ending in a state.",
    },
  ],
});
