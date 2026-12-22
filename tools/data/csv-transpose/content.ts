import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste CSV, or copy cells from Excel or Google Sheets and paste them. Press Sample to try it.",
    "The transposed table appears straight away: the first column is now the first row.",
    "Choose the separator for the result if it should differ from the input.",
    "Copy or download the result.",
  ],
  sections: [
    {
      heading: "When a table is the wrong way round",
      paragraphs: [
        "Reports are often laid out for reading, with months across the top and metrics down the side, while charts, databases and import tools usually want one row per month. Survey exports sometimes put each respondent in a column. Bank and accounting reports put dates across. Transposing flips the table on its diagonal so the first column becomes the header row and every row becomes a column.",
        "Spreadsheets can do this with Paste Special, but that needs the program, a careful selection and an empty area to paste into. Here you paste, and the flipped table is ready to copy or download.",
      ],
      table: {
        caption: "Before and after transposing",
        head: ["Before", "After"],
        rows: [
          ["`Metric, Jan, Feb, Mar`", "`Metric, Orders, Revenue`"],
          ["`Orders, 120, 135, 160`", "`Jan, 120, 2,45,000`"],
          ["`Revenue, 2,45,000, 2,80,500, 3,10,000`", "`Feb, 135, 2,80,500`"],
        ],
      },
    },
    {
      heading: "Every value kept exactly",
      paragraphs: [
        "Values are moved, never changed. Amounts with commas, dates in any format, text with line breaks and leading zeros all arrive in the transposed table exactly as they were, and quoted cells stay intact because the CSV is parsed properly rather than split on commas.",
        "When some rows are shorter than others, the missing cells become empty cells so the result is a complete rectangle with no values out of place. Transposing twice gives back the original table.",
      ],
    },
    {
      heading: "Large files, privately",
      paragraphs: [
        "The whole table is transposed in your browser, so the file is never uploaded and even big exports finish quickly. Keep in mind that a file with many rows becomes a file with many columns, and spreadsheet programs have column limits: Excel allows 16,384 columns per sheet.",
        "To change column order without flipping the table, use the [CSV Column Editor](/tools/csv-column-editor), and to look through the result as a sortable table, open it in the [CSV Viewer](/tools/csv-viewer).",
      ],
    },
  ],
  useCases: [
    "Turning a monthly report with months across the top into rows for a chart or database.",
    "Flipping survey results so each respondent is a row.",
    "Students reshaping data for an assignment or statistics software.",
  ],
  faq: [
    {
      question: "What does transposing a CSV do?",
      answer:
        "It swaps rows and columns. The first row becomes the first column, the second row the second column, and so on, so a wide table becomes a tall one.",
    },
    {
      question: "Can I transpose cells copied from Excel?",
      answer:
        "Yes. Copied cells are separated by tabs, which is detected automatically. Paste them in, and copy the transposed result back into your sheet.",
    },
    {
      question: "Is there a size limit?",
      answer:
        "No fixed limit. It depends on your device's memory, and typical exports of thousands of rows transpose in moments. The result may exceed a spreadsheet's column limit.",
    },
  ],
});
