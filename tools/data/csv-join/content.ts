import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste or drop the main file as File A, such as orders, and the lookup file as File B, such as customers. Press Sample on both to try it.",
    "Check the key columns. A shared column such as `customer_id` is picked for you; change it if needed.",
    "Choose the result: every row of A with B's details added, only rows found in both, or the rows that have no match.",
    "Pick which columns to bring from B, then copy or download the joined file.",
  ],
  sections: [
    {
      heading: "VLOOKUP for whole files",
      paragraphs: [
        "The classic spreadsheet task: an orders export has a customer ID, the customer list has names and phone numbers, and you need both in one sheet. In Excel that means a VLOOKUP for each column, or an XLOOKUP, dragged down every row, and `#N/A` wherever an ID doesn't match. Here you pick the two key columns once and every column you choose comes across in one go.",
        "Keys are matched after trimming spaces, and upper and lower case are ignored by default, so `C-101`, `c-101` and ` C-101 ` all find the same customer. Rows with an empty key never match, the same way a database treats missing values.",
      ],
    },
    {
      heading: "Choosing the result",
      paragraphs: [
        "The result options are the standard database joins, described in plain words:",
      ],
      table: {
        caption: "Join types",
        head: ["Result", "Also known as", "Use it to"],
        rows: [
          [
            "Keep every row of A",
            "Left join, VLOOKUP",
            "Add details to a list without losing any row",
          ],
          [
            "Only rows in both",
            "Inner join",
            "Keep just the records that match",
          ],
          [
            "Every row of A and B",
            "Full outer join",
            "Combine two lists completely",
          ],
          [
            "Rows of A with no match in B",
            "Anti-join",
            "Find orders with an unknown customer",
          ],
          [
            "Rows of B with no match in A",
            "Anti-join",
            "Find customers who never ordered",
          ],
        ],
      },
    },
    {
      heading: "Duplicates and clashing names",
      paragraphs: [
        "If a key appears more than once in File B, First match takes the first one, exactly as VLOOKUP does, and Every match repeats the row from A once per match, as SQL does. Every row of A and B always uses every match, so no row of B is left out. The status line warns how many keys are repeated so you can decide. When both files have a column with the same name, the one from B gets ` (B)` added so nothing is overwritten. Add a Found in B column to mark each row yes or no (or only here, for a row that is only in B), which is handy for checking a list against another.",
        "To see what changed between two versions of the same file rather than combining different files, use [CSV Compare](/tools/csv-compare). To stack files with the same columns on top of each other, use the [CSV Merger](/tools/csv-merger). Both files stay in your browser; nothing is uploaded.",
      ],
    },
  ],
  useCases: [
    "Adding customer names and phone numbers to an orders or invoice export.",
    "Matching a payment report against a list of invoices to find what's unpaid.",
    "Finding which leads from a campaign list are already customers.",
    "Combining product prices from one system with stock levels from another.",
  ],
  faq: [
    {
      question: "How do I do a VLOOKUP between two CSV files?",
      answer:
        "Put the main file in A and the lookup file in B, pick the shared column on each side, and keep Keep every row of A. B's columns are added to every matching row of A.",
    },
    {
      question: "How do I find rows that are in one file but not the other?",
      answer:
        "Choose Rows of A with no match in B, or the reverse. You get just the rows whose key doesn't appear in the other file, ready to download.",
    },
    {
      question: "What if the IDs are in different cases or have spaces?",
      answer:
        "Spaces at the ends are always ignored and repeated spaces are treated as one. Upper and lower case are ignored too unless you untick that option.",
    },
    {
      question: "Can I join on two columns, like name and date?",
      answer:
        "Not directly. Use the CSV Column Editor to join the two columns into one key in each file first, then match on that new column here.",
    },
  ],
});
