import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the direction: JSON Lines → JSON or JSON → JSON Lines.",
    "Paste the data or drop a `.jsonl`, `.ndjson` or `.json` file onto the input.",
    "For JSON output, pick the indentation, or Minified for the smallest file.",
    "If some lines couldn't be read, check the list of line numbers under the result.",
    "Copy or download the result, or press Swap to convert it back.",
  ],
  sections: [
    {
      heading: "What JSON Lines is",
      paragraphs: [
        "JSON Lines, also called JSONL, NDJSON (newline-delimited JSON) or LDJSON, puts one complete JSON value on each line, usually an object. There are no square brackets around the whole file and no commas between records. Because each line stands alone, a program can read a huge file one record at a time, add a record to the end without rewriting anything, or split the file across machines.",
        "That is why the format shows up in application logs, data warehouse imports such as BigQuery, Elasticsearch bulk requests, web scraping output and machine learning datasets, including the files used to fine-tune language models. Most other tools, though, expect an ordinary JSON array, which is what this converter produces.",
      ],
    },
    {
      heading: "From JSON Lines to a JSON array",
      paragraphs: [
        "Each non-blank line is parsed on its own and added to an array in the same order. Windows and Unix line endings both work, and blank lines are ignored. If a line isn't valid JSON, for example because a log message was cut off half-way, that line is skipped and listed with its line number and the reason, while every other line is still converted. You can fix the listed lines and paste the file again.",
        "Choose two spaces, four spaces or tabs for readable output, or Minified to keep the array on one line. To look at the result as a table, take it to [JSON to CSV](/tools/json-to-csv).",
      ],
    },
    {
      heading: "From a JSON array to JSON Lines",
      paragraphs: [
        "Each item of the array is written on its own line in compact form, with a line break after the last one, which is what most importers expect. Line breaks inside strings are kept escaped as `\\n`, so a record never spills over two lines. If the input is a single object rather than an array, it becomes a file with one line.",
        "A spreadsheet can make the trip too: convert it with [CSV to JSON](/tools/csv-to-json) first, then switch to JSON → JSON Lines here.",
      ],
      table: {
        caption: "The same two records in each format",
        head: ["Format", "Text"],
        rows: [
          ["JSON array", '`[{"id":1},{"id":2}]`'],
          ["JSON Lines", '`{"id":1}` then `{"id":2}` on the next line'],
        ],
      },
    },
    {
      heading: "Large files and privacy",
      paragraphs: [
        "Log files and datasets can be big. Everything here happens in your browser, so a large file is limited by your device's memory rather than by an upload limit, and very large inputs are summarised instead of being shown in full in the text box. Nothing you open is uploaded, which matters for logs that contain user IDs, email addresses or IP addresses.",
      ],
    },
  ],
  useCases: [
    "Developers reading application or server logs written as JSON Lines.",
    "Preparing fine-tuning or evaluation datasets for AI models that expect JSONL.",
    "Turning a BigQuery or MongoDB export into an array for a script or a chart.",
    "Building an Elasticsearch or OpenSearch bulk file from a JSON array.",
    "Finding the broken lines in a JSONL file that an importer rejected.",
  ],
  faq: [
    {
      question: "What is the difference between JSON and JSON Lines?",
      answer:
        "A JSON file holds one value, usually an array wrapped in square brackets. A JSON Lines file holds one value per line with nothing around them, so it can be read and written a line at a time.",
    },
    {
      question: "Is NDJSON the same as JSONL?",
      answer:
        "Yes, for practical purposes. NDJSON, JSONL and LDJSON are names for the same idea: one JSON value per line, separated by line breaks.",
    },
    {
      question: "What happens to lines that aren't valid JSON?",
      answer:
        "They are skipped, and each one is listed with its line number and the problem, so you can fix them. All the valid lines are still converted.",
    },
    {
      question: "Can I convert a CSV file to JSON Lines?",
      answer:
        "Yes, in two steps: convert the CSV with CSV to JSON, then paste the result here with the direction set to JSON → JSON Lines.",
    },
    {
      question: "Are my logs uploaded?",
      answer:
        "No. The file is read and converted in your browser, so log entries and datasets stay on your device.",
    },
  ],
});
