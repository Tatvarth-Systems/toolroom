import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your CSV file, or paste the data. Press Sample to try it.",
    "Choose how to split: a fixed number of rows per file, a number of equal files, or one file per value of a column such as city or branch.",
    "Leave Header in every file ticked so each part can be opened or imported on its own.",
    "Download a single part with its button, or press Download all as ZIP.",
  ],
  sections: [
    {
      heading: "When a file is too big to use",
      paragraphs: [
        "Import screens often have a row limit: a bulk email tool may accept 10,000 contacts per upload, an online store a few thousand products, and a government or bank portal even fewer. Spreadsheet programs struggle with very large files too, and an email attachment limit can stop you sending a big export at all. Splitting the file into parts solves each of these without losing a row.",
        "Every part keeps the header row, so each file is complete on its own and imports exactly like the original would have. Parts are numbered with leading zeros, such as `part-01` and `part-02`, so they sort in the right order in any folder.",
      ],
    },
    {
      heading: "Three ways to split",
      paragraphs: [
        "Rows per file makes parts of a fixed size, with any remainder in the last part. Use it when the destination has a row limit: set it a little under the limit to be safe. Number of files divides the rows as evenly as possible, which suits sharing work among a team, such as dividing a calling list between four people.",
        "By column value makes one file for each value of a column, named after the value. A national order list becomes one file per state, a student list one file per class, and a lead list one file per sales executive, ready to send to each. Values are matched exactly after trimming spaces, so check spellings first with the [CSV Cleaner](/tools/csv-cleaner) if the same city is written in different ways.",
      ],
      table: {
        caption: "Which split to use",
        head: ["Goal", "Split by"],
        rows: [
          ["Stay under an import limit of 5,000 rows", "Rows per file: 5000"],
          ["Share a calling list between 4 people", "Number of files: 4"],
          ["Send each branch its own orders", "By column value: Branch"],
          ["One file per class or section", "By column value: Class"],
        ],
      },
    },
    {
      heading: "Downloads and privacy",
      paragraphs: [
        "Download all as ZIP gives you every part in one archive, and each part can also be downloaded on its own from the list. The separator can be changed for the parts, and the Excel marker makes ₹ and non-English text show correctly when the parts are opened in Excel. Splitting happens in your browser, so the file is never uploaded, however large or sensitive it is.",
        "To put files back together later, use the [CSV Merger](/tools/csv-merger).",
      ],
    },
  ],
  useCases: [
    "Staying under the row limit of an email, SMS or store import.",
    "Sending each branch, region or salesperson only their own rows.",
    "Dividing a calling or follow-up list between team members.",
    "Making a large export small enough to open in a spreadsheet or attach to an email.",
  ],
  faq: [
    {
      question: "How do I split a large CSV file into smaller files?",
      answer:
        "Drop the file here, choose Rows per file and the size you need, then press Download all as ZIP. Each part has the header row and opens on its own.",
    },
    {
      question: "Can I split a CSV by the values in a column?",
      answer:
        "Yes. Choose By column value and pick the column, such as City. You get one file per city, named after it, each with the header row.",
    },
    {
      question: "Is the header row kept in every file?",
      answer:
        "Yes, by default. Untick Header in every file if the destination expects only data rows.",
    },
    {
      question: "How big a file can I split?",
      answer:
        "It depends on your device's memory, not on any upload limit, because the file never leaves your browser. Files of tens of megabytes split comfortably on a typical laptop.",
    },
  ],
});
