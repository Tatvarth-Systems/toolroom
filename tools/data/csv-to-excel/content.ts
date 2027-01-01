import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste CSV, TSV or JSON into the box, or open a file. Press Sample to try it.",
    "To add more sheets, drop more files on the right. Each file becomes a sheet named after it.",
    "Leave Store numbers, dates and true / false as values ticked so Excel can sum and sort them.",
    "Check the preview, give the workbook a name if you like, and press Download .xlsx.",
  ],
  sections: [
    {
      heading: "Why not just open the CSV in Excel?",
      paragraphs: [
        "Double-clicking a CSV file lets Excel guess what each value is, and its guesses change your data. PIN codes and phone numbers lose their leading zeros, so `011234` becomes `11234`. Long numbers such as card and account numbers turn into `1.23E+15` and lose their last digits. Text that looks like a date, such as a product code `3-4`, becomes a date. On some computers Excel also reads the file with the wrong encoding or the wrong separator, so ₹ turns into odd symbols or every row lands in one column.",
        "Converting to `.xlsx` first avoids all of that, because each cell is stored with a definite type before Excel ever sees it. You also get a single file that opens the same way for everyone you send it to, on Windows, Mac, Google Sheets, LibreOffice and Numbers.",
      ],
    },
    {
      heading: "How values are stored",
      paragraphs: [
        "With Store numbers, dates and true / false as values ticked, a cell becomes a real Excel number only when it is a plain number: no leading zeros, no grouping commas, no exponent (`12E3` is usually a code) and no more than 15 digits, which is all Excel can hold exactly. ISO dates such as `2026-01-31` become real dates you can sort and filter (Excel has none before 1900, so older ones stay text), and `true` and `false` become Excel's TRUE and FALSE. Everything else is stored as text, exactly as written. Untick the option to store every cell as text.",
        "Text that starts with `=`, such as `=SUM(A1:A9)`, is stored as text and never as a formula, so a CSV that came from a web form can't run anything when the workbook is opened. A sheet holds at most 1,048,576 rows and 16,384 columns, and a cell 32,767 characters; the page tells you when your data is larger.",
      ],
      table: {
        caption: "How cells are stored with type detection on",
        head: ["In the CSV", "In Excel", "Stored as"],
        rows: [
          ["`2450.5`", "`2450.5`", "Number"],
          ["`011234`", "`011234`", "Text (leading zero kept)"],
          [
            "`1234567890123456`",
            "`1234567890123456`",
            "Text (too long to be a number)",
          ],
          ["`2026-01-31`", "`2026-01-31`", "Date"],
          ["`=HYPERLINK(...)`", "`=HYPERLINK(...)`", "Text, never a formula"],
        ],
      },
    },
    {
      heading: "Several files, one workbook",
      paragraphs: [
        "Monthly exports, one file per branch or one per marketplace are easier to share as a single workbook. Drop all the files at once and each becomes its own sheet, in the order you added them, named after its file. Names are shortened to Excel's 31-character limit, characters Excel doesn't allow in sheet names are replaced, and repeated names get a number. Remove a file with the cross on its chip.",
        "The separator of each CSV file is detected separately, so comma, semicolon, tab and pipe files can be mixed. JSON files are flattened the same way as in [JSON to CSV](/tools/json-to-csv): nested fields become columns named with dots.",
      ],
    },
    {
      heading: "A tidy, private result",
      paragraphs: [
        "With First row is headers ticked, the header row stays text and gets Excel's filter buttons, so you can sort and filter straight away. Fit column widths sizes each column to its contents, up to a sensible maximum. The workbook is built in your browser and downloaded directly, so customer lists and figures are never uploaded. To go back from Excel to CSV, use [Excel to CSV](/tools/excel-to-csv).",
      ],
    },
  ],
  useCases: [
    "Sending a CSV export from a website, CRM or payment gateway to someone who works in Excel.",
    "Keeping PIN codes, phone numbers and IDs intact when a spreadsheet will be shared.",
    "Combining monthly or per-branch CSV reports into one workbook with a sheet each.",
    "Turning a JSON API response into an Excel file for a manager or client.",
    "Teachers combining attendance or marks exports into a single workbook.",
  ],
  faq: [
    {
      question: "How do I convert a CSV file to Excel?",
      answer:
        "Open or paste the CSV here and press Download .xlsx. The workbook is created in your browser and saved straight to your device, with nothing uploaded.",
    },
    {
      question: "How do I stop Excel removing leading zeros?",
      answer:
        "Convert the CSV here instead of opening it in Excel directly. Values with leading zeros, such as 011234, are stored as text in the workbook, so Excel shows them exactly as they are.",
    },
    {
      question: "Can I put several CSV files into one Excel file?",
      answer:
        "Yes. Drop all of them into the More sheets box. Each file becomes a separate sheet named after the file, in the order you added them.",
    },
    {
      question: "Can I convert JSON to Excel?",
      answer:
        "Yes. Paste or open the JSON. Nested objects are flattened into columns named with dots, and lists are joined into one cell, before the workbook is built.",
    },
    {
      question: "Does the Excel file include formatting?",
      answer:
        "It includes typed cells, date formats, column widths and filter buttons on the header row. Colours, fonts and other styling aren't added.",
    },
  ],
});
