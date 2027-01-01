import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop an `.xlsx`, `.xls`, `.xlsb` or `.ods` file onto the box, or press Choose a file.",
    "Pick the sheet you want. Hidden sheets are listed too, marked as hidden.",
    "Choose Plain values for clean data, or As shown in Excel to keep the formatting you see on screen.",
    "Choose CSV or JSON, and the separator for CSV, then check the preview table.",
    "Copy or download the sheet, or press All sheets as ZIP to get every sheet as its own file.",
  ],
  sections: [
    {
      heading: "Convert a workbook without opening Excel",
      paragraphs: [
        "Most import screens, scripts and databases want CSV, but data often arrives as an Excel workbook: a supplier price list, an attendance register, a bank's download or a report from accounting software. Saving it as CSV normally means opening Excel, finding the right sheet, choosing the right Save As option and repeating that for every sheet.",
        "This converter reads the workbook in your browser and shows each sheet as a table, so you can check it before you export. It handles modern `.xlsx` and macro-enabled `.xlsm` files, binary `.xlsb`, the older `.xls` format from Excel 97–2003, and `.ods` from LibreOffice and OpenOffice. Formulas are exported as the value they last calculated, which is what Excel itself puts in a CSV.",
      ],
    },
    {
      heading: "Plain values or what Excel shows",
      paragraphs: [
        "A cell in Excel has a value and a display format. The amount `1234.5` might be shown as `1,234.50` or `₹1,234.50`, and the date stored as day number `46053` might be shown as `31/01/2026` or `31-Jan-26`. You choose which one goes into the file.",
        "Plain values gives the clean underlying data: numbers without grouping or currency signs, dates as ISO dates such as `2026-01-31`, and hours worked as `27:30:00`, which every database and programming language reads the same way. As shown in Excel writes the text with its format, which suits a file that people will read or that must match a printed report. One format can differ: Excel writes its default short date in the order of your computer's region, and here it always comes out as month/day/year, such as `1/31/26`. Use Plain values if your sheet has such dates.",
      ],
      table: {
        caption: "The same cells exported in each mode",
        head: ["Cell in Excel", "Plain values", "As shown in Excel"],
        rows: [
          ["`1,234.50`", "`1234.5`", "`1,234.50`"],
          ["`31/01/2026`", "`2026-01-31`", "`31/01/2026`"],
          ["`TRUE`", "`TRUE`", "`TRUE`"],
          ["`011234` (stored as text)", "`011234`", "`011234`"],
        ],
      },
    },
    {
      heading: "Dates, leading zeros and merged cells",
      paragraphs: [
        "Dates are converted from Excel's own day numbers directly, so they can't shift by a day because of your computer's time zone, a common problem with converters that go through JavaScript dates. Workbooks that use the 1904 date system, created on old versions of Excel for Mac, are detected and converted correctly.",
        "PIN codes, phone numbers and IDs that were stored as text keep their leading zeros. If they were typed into Excel as numbers, Excel has already removed the zeros inside the file, and no converter can bring them back.",
        "Merged cells hold their value only in the first cell; the rest are empty. That is accurate but awkward when a merged region heading covers several rows. Tick Repeat merged cells to copy the value into every cell of the merge, so each row is complete when you sort or filter it later.",
      ],
    },
    {
      heading: "CSV, JSON and every sheet at once",
      paragraphs: [
        "CSV output can use commas, semicolons, tabs or pipes, and the UTF-8 marker option makes Excel read ₹ and non-English text correctly if the file is opened in Excel again. JSON output uses the first row as keys and turns plain numbers and TRUE or FALSE into JSON numbers and booleans, keeping codes with leading zeros as text.",
        "All sheets as ZIP saves each sheet as its own file, named after the sheet, in a single download. The workbook is opened on your device and nothing is uploaded, so payroll, customer and financial sheets stay private. To go the other way, use [CSV to Excel](/tools/csv-to-excel), and to look at a CSV as a table, use the [CSV Viewer](/tools/csv-viewer).",
      ],
    },
  ],
  useCases: [
    "Accountants exporting a sheet from a client's workbook for import into accounting software.",
    "Shop owners turning a supplier's Excel price list into CSV for an online store.",
    "Developers converting spreadsheets maintained by colleagues into JSON for an app.",
    "Analysts splitting a many-sheet report into separate CSV files for a database load.",
    "Anyone on a Chromebook, tablet or shared computer without Excel installed.",
  ],
  faq: [
    {
      question: "How do I convert an Excel file to CSV?",
      answer:
        "Drop the .xlsx or .xls file on this page, pick the sheet, and press Download. The CSV is created in your browser, so the workbook is never uploaded.",
    },
    {
      question: "Can I convert all sheets at once?",
      answer:
        "Yes. Press All sheets as ZIP to download one CSV or JSON file per sheet, each named after its sheet, in a single ZIP archive.",
    },
    {
      question: "Why do my dates look different from Excel?",
      answer:
        "With Plain values, dates are written as ISO dates such as 2026-01-31, which other software reads reliably. Choose As shown in Excel to keep a date format that was chosen in the sheet.",
    },
    {
      question: "What happens to formulas?",
      answer:
        "Each formula is exported as the value it last calculated in the workbook, the same as when Excel saves a CSV. The formulas themselves aren't included.",
    },
    {
      question: "Can it open password-protected workbooks?",
      answer:
        "No. Remove the password in Excel first: open the file, go to File, Info, Protect Workbook, Encrypt with Password, clear the box and save it.",
    },
    {
      question: "Is my spreadsheet uploaded?",
      answer:
        "No. The workbook is read by your browser on your device. Nothing is sent to a server, so it is safe for payroll, customer and financial data.",
    },
  ],
});
