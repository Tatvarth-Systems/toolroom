import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Open file and choose a `.csv`, `.tsv` or `.txt` file, drop it onto the box, or paste the contents. Press Sample to try it.",
    "Check that the separator, which is detected for you, looks right. Untick First row is headers if the file has no header row.",
    "Click a column heading to sort by it. Click again to reverse the order, and a third time to go back to the original order.",
    "Type in the search box to show only matching rows, in every column or one column you pick.",
    "See the selected column's stats on the side, then copy or download the rows you are looking at.",
  ],
  sections: [
    {
      heading: "A quick way to open a CSV file",
      paragraphs: [
        "CSV files are everywhere: bank statements, marketplace order reports, attendance sheets, analytics exports and anything else a program saves as a table. Opening one usually means starting Excel, which may be slow, may not be installed, or may quietly change your data: it drops the leading zeros from PIN codes and phone numbers, turns long ID numbers into `1.23E+15`, and reformats anything that looks like a date.",
        "This viewer shows the file exactly as it is written, as a table with a row number for each record. Nothing is converted or reformatted. Separators are detected automatically, quoted cells with commas or line breaks inside them are handled correctly, and you can switch the header row off when the file has none.",
      ],
    },
    {
      heading: "Sort, search and stats",
      paragraphs: [
        "Click a heading to sort. Numbers sort by value, including amounts written as `₹1,200` or `12,34,567`, and text sorts alphabetically with numbers inside it in order, so `Item 2` comes before `Item 10`. Empty cells always go to the bottom. The search box keeps only rows that contain your text, ignoring capital letters, across all columns or in one column.",
        "The panel beside the table describes the column you last clicked: what it seems to hold, how many cells are filled and empty, how many distinct values there are, and the most common values. For numeric columns it also gives the smallest and largest value, the total and the average. That is often enough to answer the question you opened the file for, such as how many orders are unpaid or what the total sales were.",
      ],
      table: {
        caption: "What the column panel tells you",
        head: ["Figure", "Useful for"],
        rows: [
          [
            "Empty",
            "Spotting missing phone numbers, emails or amounts before an import",
          ],
          [
            "Distinct",
            "Checking that IDs are unique, or how many cities or categories there are",
          ],
          [
            "Most common",
            "Finding repeated values and typos, such as `Bangalore` and `Bengaluru`",
          ],
          ["Total and average", "Quick sums without writing a formula"],
        ],
      },
    },
    {
      heading: "Large files",
      paragraphs: [
        "The table only draws the rows on screen and adds more as you scroll, so files with hundreds of thousands of rows stay smooth. The file is read into your browser's memory, so the real limit is your device: tens of megabytes are fine on a laptop, while phones do better with smaller files. Very large files aren't shown in the text box, but the table and search still use every row.",
      ],
    },
    {
      heading: "Take the rows you need",
      paragraphs: [
        "Download rows saves the rows you can currently see, in the order you sorted them, as a new CSV file. Copy for spreadsheet copies them with tabs between cells, so they paste neatly into Excel or Google Sheets. The original file is never changed. To convert the data, use [CSV to JSON](/tools/csv-to-json), or change its separator with the [CSV Delimiter Converter](/tools/csv-delimiter-converter).",
        "The file is opened by your browser and never uploaded, so it is safe to look at customer lists, salaries or bank exports.",
      ],
    },
  ],
  useCases: [
    "Small business owners checking a marketplace or payment gateway report without Excel.",
    "Analysts taking a first look at a dataset: what each column holds and how much is missing.",
    "Checking an export before importing it into a CRM, accounting software or email tool.",
    "Students opening data files for coursework on a Chromebook or a shared computer.",
    "Finding one customer, order or transaction in a long file with search.",
  ],
  faq: [
    {
      question: "How do I open a CSV file without Excel?",
      answer:
        "Press Open file on this page and choose the CSV. It opens as a table in your browser, on any computer or phone, with nothing to install and nothing uploaded.",
    },
    {
      question: "Will the viewer change my data the way Excel does?",
      answer:
        "No. Values are shown exactly as they are in the file. Leading zeros, long numbers and date-like text are left alone, and the file on your device is never modified.",
    },
    {
      question: "Can it open very large CSV files?",
      answer:
        "Yes, within your device's memory. Only the visible rows are drawn, so scrolling stays smooth with hundreds of thousands of rows on a typical laptop.",
    },
    {
      question: "Can I save a filtered or sorted version?",
      answer:
        "Yes. Search and sort until the table shows what you need, then press Download rows to save exactly those rows, in that order, as a new CSV file.",
    },
    {
      question: "Does it open Excel files?",
      answer:
        "This viewer reads CSV and other delimited text. Save an Excel sheet as CSV first, using File, Save As, CSV UTF-8, and then open it here.",
    },
  ],
});
