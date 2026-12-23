import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box. The tool looks for tables on every page.",
    "Pick a table from the list and tick the ones you want to save.",
    "Compare the lines on the page with the result. Drag, add or remove a line where columns are wrong.",
    "Check that numbers and dates were read the right way round.",
    "Choose Excel or CSV and save the file.",
  ],
  sections: [
    {
      heading: "A table in a PDF is only text in neat rows",
      paragraphs: [
        "Spreadsheets have cells. A PDF has words at certain spots on the page, sometimes with lines drawn around them. That is why a statement pasted into Excel lands in a single column, with descriptions and amounts run together.",
        "This tool works out the columns from the gaps between the words and from any drawn lines. A table that continues on the next page is joined to one long list, and a header that repeats on every page is kept once.",
      ],
    },
    {
      heading: "You can see and correct the columns",
      paragraphs: [
        "No program guesses every layout right, and a wrong column is hard to notice in a sheet with hundreds of rows. So the page is shown next to the result, with a line between each pair of columns. Move a line and the result follows at once, on all pages of that table.",
        "If your table isn't found at all, switch to Whole pages. Everything on the page is then treated as one table, and you decide where its columns are.",
      ],
    },
    {
      heading: "Numbers you can add up",
      paragraphs: [
        "Amounts that arrive as text are the usual reason why a sum shows zero. Here they become real numbers and dates become real dates, so sorting, filtering and formulas work straight away.",
      ],
      table: {
        caption: "How printed values are read",
        head: ["On the page", "In the sheet"],
        rows: [
          ["1,08,218.09 or 108,218.09", "108218.09, a number"],
          ["(450.00) or 450.00-", "-450, a negative number"],
          [
            "9,500.00 Dr, in a column where every amount is marked",
            "-9500, while Cr stays positive",
          ],
          ["12.5%", "12.5%, stored as 0.125"],
          ["05/04/2026", "5 April or May 4, as you choose"],
          ["000040001234567", "Text, so no digit of an account number is lost"],
        ],
      },
    },
    {
      heading: "Before you rely on the result",
      paragraphs: [
        "Compare the number of rows and at least one total with the PDF. For a bank statement, take the opening balance, add the money in, subtract the money out and see whether you reach the closing balance. If you do, no amount was missed.",
        "Scanned statements can't be read, because they are pictures of a table. Most banks let you download a PDF with real text from net banking, and that one works. For a paper statement, [OCR PDF](/tools/ocr-pdf) can add text to the scan first, but then compare every number with the original. When the file is locked with a password, type it when asked; it is used on your device only.",
      ],
    },
  ],
  useCases: [
    "Getting a year of bank statements into Excel for a tax return.",
    "Importing a supplier's price list into your stock sheet.",
    "Copying a table from a report or a study into your own analysis.",
    "Turning a credit card bill into a list that you can sort by amount.",
  ],
  faq: [
    {
      question: "Is it safe to convert a bank statement here?",
      answer:
        "The file never leaves your device. Your browser reads the PDF and builds the spreadsheet itself, so there is no server that could keep a copy of your account number or balance.",
    },
    {
      question: "Two columns ended up as one. What can I do?",
      answer:
        "Press Add a line under the picture of the page and drag the new line between the two columns. The result changes while you drag. To join two columns, tap the line between them and press Remove the marked line.",
    },
    {
      question: "Why are long descriptions sometimes joined with odd spaces?",
      answer:
        "The bank broke the text wherever the column ended, even inside a word or a number, and a PDF doesn't say which. Set Long entries to Join without a space if your statement cuts words, or to Rows of their own to see every line.",
    },
    {
      question: "Does it work with password protected statements?",
      answer:
        "Yes, if you know the password. Banks often use your date of birth, customer number or part of your name; the email that came with the statement usually says which.",
    },
    {
      question: "Can it combine several tables into one sheet?",
      answer:
        "Yes. Choose Excel, all on one sheet, and the tables are placed below each other with an empty row between them. Parts of one table on several pages are joined without a gap.",
    },
    {
      question: "Does it also copy colors, borders and formulas?",
      answer:
        "No. You get the values in clean rows and columns. A PDF contains no formulas, only the results that were printed.",
    },
  ],
});
