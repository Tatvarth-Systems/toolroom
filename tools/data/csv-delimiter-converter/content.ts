import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the file's contents or drop the file onto the input. Its current separator is detected for you.",
    "Choose the separator you need under To: comma, semicolon, tab or pipe.",
    "Pick line endings and quoting if the program you are importing into is fussy about them.",
    "Tick UTF-8 marker for Excel if the file has ₹ or non-English text and will be opened in Excel.",
    "Download the converted file, or copy it.",
  ],
  sections: [
    {
      heading: "Why separators cause so much trouble",
      paragraphs: [
        "CSV stands for comma-separated values, but not every CSV file uses commas. In countries that write decimals with a comma, such as Germany, France and Brazil, Excel saves and expects semicolons instead, because `1,5` would otherwise split into two cells. Databases and older banking systems often export tab-separated (TSV) or pipe-separated files. Open one of these in a program that expects something else and every row lands in a single column.",
        "Swapping the character with find and replace doesn't work, because the same character can appear inside a value. A customer named `Rao, Anil` or an address with a comma in it would be split in two. This converter reads the file properly first, respecting quoted cells, then writes it again with the new separator, adding quotes only where the new separator now appears inside a value.",
      ],
      table: {
        caption: "Common separators and where you meet them",
        head: ["Separator", "Typical source", "File extension"],
        rows: [
          [
            "Comma `,`",
            "Excel and Google Sheets in India, the US and the UK",
            "`.csv`",
          ],
          [
            "Semicolon `;`",
            "Excel in much of Europe and South America",
            "`.csv`",
          ],
          [
            "Tab",
            "Database exports, copy and paste from spreadsheets",
            "`.tsv` or `.txt`",
          ],
          [
            "Pipe `|`",
            "Bank statements, mainframe and ERP exports",
            "`.txt` or `.psv`",
          ],
        ],
      },
    },
    {
      heading: "Quoting and line endings",
      paragraphs: [
        'By default a cell is wrapped in double quotes only when it has to be: when it contains the separator, a quote, a line break, or a space at either end. Some import tools insist that every cell is quoted; choose Every cell for those. Quotes inside values are doubled, as the CSV standard requires, so `say "hi"` is written as `"say ""hi"""`.',
        "Windows programs traditionally end lines with a carriage return and a line feed (CRLF), and Excel writes CSV files that way. Mac and Linux tools use a single line feed (LF). Most software accepts both, but command-line tools and some databases count the stray carriage return as part of the last value. Line breaks inside quoted cells are kept as they are.",
      ],
    },
    {
      heading: "Fixing garbled characters in Excel",
      paragraphs: [
        "If your file contains the rupee sign, accented names or Indian-language text and Excel shows odd symbols instead, the file is probably UTF-8 without a byte order mark. Ticking UTF-8 marker for Excel adds that mark at the very start of the file, and Excel then reads it correctly. The file is otherwise unchanged.",
        "Everything happens on your device: the file is read by your browser and the new one is built in memory, so it is never uploaded. To look at the data as a table first, open it in the [CSV Viewer](/tools/csv-viewer). To turn it into JSON instead, use [CSV to JSON](/tools/csv-to-json).",
      ],
    },
  ],
  useCases: [
    "Opening a semicolon CSV from a European supplier or software in Excel set up for India or the US.",
    "Turning a TSV database dump into a CSV that a CRM or email tool will import.",
    "Converting a pipe-separated bank or ERP export into an ordinary CSV.",
    "Preparing a file with CRLF or LF line endings for a picky import script.",
    "Quoting every cell before loading data into a system that requires it.",
  ],
  faq: [
    {
      question: "How do I change a CSV from commas to semicolons?",
      answer:
        "Open the file here, leave From on Detect and choose Semicolon under To. Download the result. Cells that contain semicolons are quoted automatically so they stay in one piece.",
    },
    {
      question: "How do I convert TSV to CSV?",
      answer:
        "Open the .tsv file, check that From says Detect or Tab, and choose Comma under To. To go the other way, choose Tab and the download is saved as .tsv.",
    },
    {
      question: "Why does Excel put all my data in one column?",
      answer:
        "Excel expected a different separator from the one in the file, usually semicolon instead of comma or the reverse, depending on your region settings. Convert the file to the separator your Excel expects.",
    },
    {
      question: "Will commas inside my values break the file?",
      answer:
        "No. The file is read properly before it is rewritten, so values that contain the new separator are wrapped in quotes and stay in a single cell.",
    },
    {
      question: "Is my file uploaded?",
      answer:
        "No. Reading and rewriting the file happens in your browser, so the data never leaves your computer or phone.",
    },
  ],
});
