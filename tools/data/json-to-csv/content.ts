import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste JSON into the input, drop a `.json` file onto it or press Open file. Press Sample to see how nested data is handled.",
    'If the JSON wraps its records in an object, such as `{"data": [...]}`, check that Rows from points at the right list.',
    "Choose how lists inside a record are written: joined into one cell, kept as JSON, or one column per item.",
    "Pick the separator, and tick UTF-8 marker for Excel if the file will be opened in Excel and has ₹ or non-English text.",
    "Check the preview table, then copy the CSV or download it.",
  ],
  sections: [
    {
      heading: "From records to rows",
      paragraphs: [
        "JSON stores data as records that can hold other records, while a CSV file is a flat grid. This converter writes one row per record and one column per field. Columns appear in the order they are first seen, and a record that lacks a field simply gets an empty cell, so records with different shapes still line up.",
        'Most API responses don\'t start with the list you want. They wrap it, as in `{"status": "ok", "data": {"orders": [...]}}`. The converter looks a few levels into the document, lists every array it finds, and picks the longest list of objects for you. If it guesses wrong, choose another one, or the whole document as one row, from Rows from. A single object without such a list becomes a single row, and a list of plain values becomes one column named `value`.',
      ],
    },
    {
      heading: "How nested objects and lists are flattened",
      paragraphs: [
        'A nested object becomes several columns named with dots. `{"customer": {"name": "Asha", "city": "Pune"}}` turns into the columns `customer.name` and `customer.city`, however deep the nesting goes. The [CSV to JSON](/tools/csv-to-json) converter can turn those dotted headers back into nested objects. Lists, null and empty objects don\'t come back as they were, because a CSV cell only holds text.',
        "Lists need a decision, because a cell can only hold one value. Choose the option that suits where the file is going next.",
      ],
      table: {
        caption: 'Ways to write the list `"tags": ["new", "sale"]`',
        head: ["Lists option", "Columns", "Cells"],
        rows: [
          ["Join values with ;", "`tags`", "`new; sale`"],
          ["Keep as JSON", "`tags`", '`["new","sale"]`'],
          ["One column per item", "`tags.0`, `tags.1`", "`new`, `sale`"],
        ],
      },
    },
    {
      heading: "Getting the file to open cleanly in Excel",
      paragraphs: [
        "Excel guesses a CSV file's text encoding, and on Windows it often guesses wrong. The rupee sign, accented names and Hindi or Tamil text then come out as strings like `â‚¹`. Ticking UTF-8 marker for Excel adds an invisible byte order mark to the start of the file, which tells Excel to read it as UTF-8. Google Sheets and Numbers don't need it but aren't troubled by it either.",
        "In parts of Europe and in some regional settings, Excel expects semicolons rather than commas between cells. If everything lands in column A, choose Semicolon as the separator. To change the separator of a CSV you already have, use the [CSV Delimiter Converter](/tools/csv-delimiter-converter).",
        "Protect against formulas puts an apostrophe in front of text that begins with `=`, `+`, `-` or `@`, so a spreadsheet shows it rather than running it as a formula. Excel can drop that apostrophe when the file is saved there and opened again. Turn it on when the JSON holds text typed by other people, such as form entries or comments. Negative numbers are left alone.",
      ],
    },
    {
      heading: "Private by design",
      paragraphs: [
        "API responses and exports often contain names, phone numbers and order details. This converter parses the JSON with your browser's built-in parser and builds the CSV on your device, so nothing is uploaded or stored. If the JSON is invalid, the error message gives the line and column so you can fix it, or tidy it up first in the [JSON Formatter](/tools/json-formatter).",
      ],
    },
  ],
  useCases: [
    "Marketers exporting form submissions or ad platform data from an API into a spreadsheet.",
    "Analysts turning a JSON dataset into a CSV for Excel, Google Sheets or Power BI.",
    "Developers checking what an endpoint returns by viewing it as a table.",
    "Shop owners converting an order export from their store's API for their accountant.",
    "Support teams sharing ticket data with colleagues who don't read JSON.",
  ],
  faq: [
    {
      question: "How do I convert nested JSON to CSV?",
      answer:
        "Paste it in and the nested objects are flattened automatically into columns named with dots, such as customer.address.city. Lists can be joined into one cell, kept as JSON or spread over numbered columns.",
    },
    {
      question: "How do I open the result in Excel?",
      answer:
        "Download the CSV and open it in Excel. If ₹ or non-English text looks garbled, tick UTF-8 marker for Excel and download again. If all values land in one column, switch the separator to semicolon.",
    },
    {
      question: "My JSON has the records inside another object. What do I do?",
      answer:
        "Nothing, usually. The converter finds the longest list of records inside the document. If there are several lists, pick the one you want from Rows from.",
    },
    {
      question: "Why are some columns empty for some rows?",
      answer:
        "Those records don't have that field. JSON records don't all need the same fields, so the converter adds every field it finds as a column and leaves a gap where a record lacks it.",
    },
    {
      question: "Is my JSON sent anywhere?",
      answer:
        "No. The conversion happens entirely in your browser tab. Nothing is uploaded, logged or kept after you close the page.",
    },
  ],
});
