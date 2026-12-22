import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop all the CSV files you want to combine, or press Sample files to try three small ones.",
    "Leave Line up columns set to By header name, so columns match even when files list them in a different order.",
    "Keep Add a Source file column ticked if you want to know which file each row came from.",
    "Check the summary for files that are missing a column, then copy or download the combined CSV.",
  ],
  sections: [
    {
      heading: "One file from many exports",
      paragraphs: [
        "Data rarely comes in one piece. Sales arrive as one export per branch or per month, a marketplace gives you a file per week, survey responses come from several forms and each team keeps its own attendance sheet. Before you can total, filter or chart anything, the files need to become one.",
        "Copying and pasting between spreadsheets works for two files, but it is slow for twenty and fails quietly when one export has its columns in a different order. This merger combines any number of files at once, in the order you add them, and lines the columns up for you.",
      ],
    },
    {
      heading: "Columns matched by name",
      paragraphs: [
        "With By header name, each column goes where its header says it belongs. A file that lists `Date` before `Amount` combines correctly with one that lists them the other way round. A column found in only some files is added to the result and left empty for the files that don't have it, and the summary names those columns for each file so nothing is a surprise.",
        "Ignore case and spaces in headers treats `Order ID`, `order_id` and `ORDER ID` as the same column, which is common when exports come from different systems or software versions. Untick it when columns that differ only in case are genuinely different.",
      ],
      table: {
        caption: "How three differently written files combine",
        head: ["File", "Its headers", "Lands in"],
        rows: [
          [
            "orders-pune.csv",
            "`Order ID, Customer, Amount, Date`",
            "Order ID, Customer, Amount, Date",
          ],
          [
            "orders-delhi.csv",
            "`order_id; customer; date; amount; coupon`",
            "Same columns, plus a new coupon column",
          ],
          [
            "orders-chennai.csv",
            "`ORDER ID, CUSTOMER, AMOUNT, DATE`",
            "Same columns, coupon left empty",
          ],
        ],
      },
    },
    {
      heading: "By position and files without headers",
      paragraphs: [
        "By position stacks files row after row, using the first file's headers and ignoring the header rows of the rest. Use it when every file has exactly the same layout but the headers are worded differently or are in another language. If your files have no header row at all, untick Files have a header row and they are stacked as they are.",
        "Each file's separator is detected on its own, so comma, semicolon and tab files can be combined in one go. Files saved by older Excel versions in Windows encodings are read correctly too.",
      ],
    },
    {
      heading: "After merging",
      paragraphs: [
        "Combined exports often contain the same record twice, such as a customer who bought from two branches. Run the result through [Remove Duplicate Rows](/tools/remove-duplicate-rows) to catch them. To go the other way and break a big file into smaller ones, use the [CSV Splitter](/tools/csv-splitter). Your files are read in the browser and never uploaded.",
      ],
    },
  ],
  useCases: [
    "Combining monthly or weekly sales exports into one file for a yearly report.",
    "Joining per-branch or per-store files into a company-wide list.",
    "Merging marketplace order reports that list columns in different orders.",
    "Combining attendance or marks sheets from several teachers.",
  ],
  faq: [
    {
      question: "How do I merge multiple CSV files into one?",
      answer:
        "Drop all the files here at once. They are combined in the order you added them, with columns matched by header name, and you can download the result as one CSV.",
    },
    {
      question: "Can I merge CSV files with different columns?",
      answer:
        "Yes. Every column from every file is included. Where a file doesn't have a column, its rows are left empty in that column, and the summary lists what each file was missing.",
    },
    {
      question: "How do I know which file a row came from?",
      answer:
        "Keep Add a Source file column ticked. A column at the end shows the file name for each row, which helps when checking or filtering later.",
    },
    {
      question: "Is there a limit on the number of files?",
      answer:
        "No fixed limit. Everything is combined on your device, so the practical limit is your browser's memory. Dozens of typical exports combine in moments.",
    },
  ],
});
