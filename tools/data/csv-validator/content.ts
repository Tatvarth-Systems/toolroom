import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the CSV or drop the file you are about to import. Press Sample to see a file with problems.",
    "The separator is detected automatically; choose it yourself if the file uses an unusual one.",
    "Read the results, errors first. Each problem shows the column and the line numbers where it happens.",
    "Fix the file at those lines, or download the report to share with whoever sent the file.",
  ],
  sections: [
    {
      heading: "Catch import errors before the import",
      paragraphs: [
        'Import screens tend to fail with vague messages such as "invalid file" or "error on row 4,812", or worse, they succeed and quietly put values in the wrong columns. Most of these failures come from a handful of causes: a comma inside a value that wasn\'t quoted, a quote that was never closed, a header row with a missing or repeated name, or a stray blank line. This validator checks for all of them and tells you exactly where they are.',
        "Line numbers refer to lines in the file as a text editor shows them, so you can jump straight to the problem. When a quoted value spans several lines, the row's first line is given.",
      ],
    },
    {
      heading: "What is checked",
      paragraphs: [
        "Errors are problems that will break most imports. Warnings are things that often cause wrong results without an error, and notes are worth knowing about but usually harmless.",
      ],
      table: {
        caption: "Checks and their severity",
        head: ["Check", "Severity", "Why it matters"],
        rows: [
          [
            "Wrong number of fields",
            "Error",
            "Values shift into the wrong columns or the row is rejected",
          ],
          [
            "Broken quoting",
            "Error",
            "An unclosed quote swallows the rest of the file",
          ],
          [
            'Quote in an unquoted value (5" pipe)',
            "Warning",
            "Strict programs refuse the row",
          ],
          [
            "Missing or duplicate header",
            "Error",
            "Columns can't be matched by name",
          ],
          [
            "Unreadable characters (�)",
            "Error",
            "Text was decoded in the wrong encoding",
          ],
          [
            "Extra spaces, invisible characters",
            "Warning",
            "Values look equal but don't match",
          ],
          [
            "Garbled characters (Ã©, â‚¹)",
            "Warning",
            "An earlier encoding mix-up",
          ],
          [
            "Text in a number column",
            "Warning",
            "Placeholders like n/a break sums and imports",
          ],
          [
            "Formula-like value",
            "Warning",
            "May run as a formula in a spreadsheet",
          ],
          [
            "Blank line, header looks like data",
            "Warning",
            "Empty records or a missing header",
          ],
          [
            "Duplicate row, empty column",
            "Note",
            "Usually a sign of a double export",
          ],
        ],
      },
    },
    {
      heading: "Formulas and CSV injection",
      paragraphs: [
        "A value that starts with `=`, `+`, `-` or `@` can be run as a formula when the file is opened in a spreadsheet. In files built from web forms or customer input, that can be used for CSV injection, where a crafted value such as a `HYPERLINK` formula tricks the person opening the file. Negative numbers such as `-5` are not flagged. If the file will be opened in a spreadsheet, review flagged values before sharing it.",
      ],
    },
    {
      heading: "Then fix it",
      paragraphs: [
        "Most warnings can be fixed in one pass with the [CSV Cleaner](/tools/csv-cleaner), which trims spaces, removes invisible characters and drops blank rows. Garbled and unreadable characters are fixed by the [CSV Encoding Fixer](/tools/csv-encoding-fixer). The file is checked in your browser and never uploaded, so it is safe to validate customer data, payroll files and financial exports.",
      ],
    },
  ],
  useCases: [
    "Checking a product or customer file before importing it into a store, CRM or ERP.",
    "Finding the exact line behind an import error message.",
    "Reviewing data received from a client or vendor before loading it.",
    "Developers checking test fixtures and exports from their own code.",
  ],
  faq: [
    {
      question: "How do I check a CSV file for errors?",
      answer:
        "Paste or open it here. Problems are listed straight away with their severity, column and line numbers, from errors that break imports to warnings that cause wrong results.",
    },
    {
      question: "What does 'wrong number of fields' mean?",
      answer:
        "Some rows have more or fewer values than the header. It usually means a comma inside a value that wasn't wrapped in quotes, or a missing value at the end of a row.",
    },
    {
      question: "Does the validator change my file?",
      answer:
        "No. It only reads the file and reports problems. Use the CSV Cleaner or CSV Encoding Fixer to fix them, or edit the lines it points to.",
    },
    {
      question: "Can I share the results?",
      answer:
        "Yes. Download report saves every finding as a CSV with its severity, column, count and first line numbers, ready to send to whoever supplied the file.",
    },
  ],
});
