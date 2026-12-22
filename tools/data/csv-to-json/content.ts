import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your CSV into the input box, drop a `.csv` or `.tsv` file onto it, or press Open file. Press Sample to try it first.",
    "Check the separator. It is detected for you, but you can pick comma, semicolon, tab or pipe yourself.",
    "Choose whether each row becomes an object (keyed by the header row) or a plain array.",
    "Pick which values to convert: numbers, true and false, empty cells to null, and dotted headers such as `address.city` into nested objects.",
    "Copy the JSON or download it as a `.json` file.",
  ],
  sections: [
    {
      heading: "How CSV becomes JSON",
      paragraphs: [
        'A CSV file is a table written as text: one line per row, with cells separated by commas. JSON describes the same data as a list of records, which is what most APIs, JavaScript code and NoSQL databases expect. This converter reads the first row as column names and writes every other row as an object with those names as keys, so `name,city` followed by `Asha,Pune` becomes `[{"name": "Asha", "city": "Pune"}]`.',
        "If your file has no header row, untick First row is headers and the columns are named `Column 1`, `Column 2` and so on. Choose Arrays instead of Objects when you want the most compact output, or when another program expects a grid of values rather than named fields.",
        'The parser follows RFC 4180, the closest thing CSV has to a standard. Cells wrapped in double quotes can contain commas, line breaks and doubled quotes (`""`), which is how Excel and Google Sheets write them. A byte order mark at the start of the file is removed, and Windows, Mac and Linux line endings all work.',
      ],
    },
    {
      heading: "Numbers, true and false, and empty cells",
      paragraphs: [
        "Everything in a CSV file is text. With Numbers ticked, a cell that is a plain number, such as `42`, `-3.5` or `1e6`, becomes a JSON number. Cells that only look like numbers are left as text on purpose: `0042` keeps its leading zeros, `1,200` keeps its comma and very long digit strings such as account or card numbers stay exactly as written, because converting them would lose digits.",
        "Indian PIN codes never start with zero, so they would become numbers. If a column holds codes rather than amounts (PIN codes, employee IDs, invoice numbers), untick Numbers so every value stays a string. Ticking Empty cells to null writes `null` instead of an empty string, which many databases treat differently.",
      ],
      table: {
        caption: "How cells are written with every conversion turned on",
        head: ["CSV cell", "JSON value", "Why"],
        rows: [
          ["`42`", "`42`", "Plain number"],
          ["`0042`", '`"0042"`', "Leading zeros would be lost"],
          ["`1,200`", '`"1,200"`', "Grouped digits are kept as written"],
          ["`TRUE`", "`true`", "Boolean, any letter case"],
          ["(empty)", "`null`", "With Empty cells to null"],
        ],
      },
    },
    {
      heading: "Nested objects from dotted headers",
      paragraphs: [
        'Spreadsheets are flat, but JSON often isn\'t. Name your columns with dots, such as `customer.name` and `customer.city`, and tick Dotted headers to nested objects to get `{"customer": {"name": …, "city": …}}`. If a dotted header clashes with a plain one, for example both `customer` and `customer.name`, the dotted one is kept as a flat key so nothing is overwritten. This is the reverse of what [JSON to CSV](/tools/json-to-csv) does when it flattens nested data.',
      ],
    },
    {
      heading: "When a row doesn't fit",
      paragraphs: [
        "Real exports are rarely perfect. If a row has more or fewer cells than the header, it is still converted, with missing cells left empty, and the line number is listed under the output so you can find it. A quote that is opened and never closed is reported too, since it swallows the rest of the file into one cell. To look at the data as a table before converting, open it in the [CSV Viewer](/tools/csv-viewer).",
        "Your file is read by your browser and converted on your device. It is never uploaded, so customer lists and exports stay private, and the converter keeps working if your connection drops after the page has loaded.",
      ],
    },
  ],
  useCases: [
    "Developers turning a spreadsheet of products or users into seed data or a JSON fixture.",
    "Analysts feeding an export from a bank, CRM or e-commerce dashboard into a script or API.",
    "Website owners converting a price list kept in Google Sheets into JSON for a static site.",
    "Students learning how tables map onto JSON objects and arrays.",
    "No-code builders preparing data for tools that only accept JSON imports.",
  ],
  faq: [
    {
      question: "How do I convert a CSV file to JSON?",
      answer:
        "Open or paste the CSV, check that the separator and header options are right, and the JSON appears straight away. Copy it or download it as a .json file. Nothing is uploaded at any point.",
    },
    {
      question: "Can I convert an Excel file to JSON?",
      answer:
        "Save the sheet as CSV first: in Excel use File, Save As, CSV UTF-8, and in Google Sheets use File, Download, Comma-separated values. Then open that file here.",
    },
    {
      question: "Why are my numbers in quotes?",
      answer:
        "Either Numbers is unticked, or the cell isn't a plain number. Values with leading zeros, thousands separators, currency signs or more than 15 digits stay as text so that nothing is lost.",
    },
    {
      question: "Does it handle semicolon-separated or tab-separated files?",
      answer:
        "Yes. The separator is detected automatically from the first rows, and you can choose comma, semicolon, tab or pipe yourself if the guess is wrong.",
    },
    {
      question: "Is there a file size limit?",
      answer:
        "There is no limit set by ToolRoom. Conversion happens in your browser, so the limit is your device's memory. Files of several megabytes convert in moments on a laptop.",
    },
    {
      question: "Can I get JSON Lines instead of a JSON array?",
      answer:
        "Convert to a JSON array here, then use the JSON Lines converter to write one object per line, which is the format BigQuery and many logging tools import.",
    },
  ],
});
