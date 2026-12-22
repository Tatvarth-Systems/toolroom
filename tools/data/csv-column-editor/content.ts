import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your CSV or drop a file. Press Sample to try it.",
    "Untick the columns you don't need, and use the arrows to put the rest in the order you want.",
    "Type new names into the boxes, or use Rename all to convert every header to a style such as snake_case.",
    "To join columns, such as first and last name, pick them under Add a column and press Add joined column.",
    "Check the preview, then copy or download the reshaped CSV.",
  ],
  sections: [
    {
      heading: "Make a file fit the import it's going into",
      paragraphs: [
        "Import screens are fussy. An online store wants columns in its own order with its own names, a CRM wants Full Name rather than first and last name, a bulk SMS tool wants only a name and a number, and a developer's script expects `snake_case` headers. Fixing this in a spreadsheet means cutting, pasting and retyping, and it's easy to paste a column into the wrong place.",
        "This editor shows your columns as a list. Each row has a tick box to keep or drop the column, a box for its name and arrows to move it. The preview and output update as you go, so you see the final file before you download it.",
      ],
    },
    {
      heading: "Join columns into one",
      paragraphs: [
        "Pick two or more columns under Add a column, choose what goes between them, such as a space, a comma and space or a hyphen, and press Add joined column. First Name and Last Name become a full name; street, city and PIN become a one-line address; a prefix and a number become an order reference. Empty values are skipped when joining, so a contact without a last name doesn't end up with a stray space.",
        "Add empty column adds a blank column with a name of your choice, for imports that require a column you don't have data for yet. Joined and empty columns can be moved, renamed and removed like any other.",
      ],
      table: {
        caption: "Rename all styles",
        head: ["Style", "Customer First Name becomes"],
        rows: [
          ["snake_case", "`customer_first_name`"],
          ["camelCase", "`customerFirstName`"],
          ["Title Case", "`Customer First Name`"],
          ["lower case", "`customer first name`"],
          ["UPPER CASE", "`CUSTOMER FIRST NAME`"],
        ],
      },
    },
    {
      heading: "Safe for personal data",
      paragraphs: [
        "Dropping columns is also the simplest way to share less. Before sending a customer list to a delivery partner or an agency, remove email addresses, notes and anything else they don't need. The file is edited in your browser and never uploaded, so the full version never leaves your device.",
        "To split one column into several instead, use the [CSV Column Splitter](/tools/csv-column-splitter). To fix spacing, case and formats inside the columns, use the [CSV Cleaner](/tools/csv-cleaner).",
      ],
    },
  ],
  useCases: [
    "Matching the column order and names that a store, CRM or accounting import expects.",
    "Combining first and last name, or address parts, into a single column.",
    "Removing personal columns before sharing a list with a partner.",
    "Converting headers to snake_case or camelCase for a database or script.",
  ],
  faq: [
    {
      question: "How do I change the order of columns in a CSV?",
      answer:
        "Paste or open the file and use the up and down arrows next to each column. The preview shows the new order straight away, and the download uses it.",
    },
    {
      question: "How do I combine two columns into one?",
      answer:
        "Under Add a column, pick both columns, choose a separator such as a space, and press Add joined column. You can then untick the original columns if you no longer need them.",
    },
    {
      question: "Can I rename all headers at once?",
      answer:
        "Yes. Use Rename all to convert every header to snake_case, camelCase, Title Case, lower case or upper case, then adjust individual names by hand.",
    },
    {
      question: "Does removing a column delete it from my original file?",
      answer:
        "No. Your original file isn't changed. The edited version is a new download, created in your browser.",
    },
  ],
});
