import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your list: a column copied from Excel or Google Sheets, lines from a document, or a comma-separated line.",
    "Pick a format under Write as, such as Comma-separated, SQL IN list or JSON array.",
    "Adjust the separator, quotes or brackets if you need something the presets don't cover.",
    "Copy the converted list, or press Use as input to convert it again.",
  ],
  sections: [
    {
      heading: "From a spreadsheet column to a line you can paste anywhere",
      paragraphs: [
        "Copy a column from Excel or Google Sheets and you get one value per line. Most places you want to paste it expect something else: an email's To field wants addresses separated by semicolons, a search box or a form wants commas, an SQL query wants quoted values in brackets, and code wants a JSON array. This tool reads the list and writes it in whichever of those you choose, with the same values in the same order.",
        "It works the other way too. Paste a comma-separated line, choose One item per line, and you get a column ready to paste back into a spreadsheet. With Read items from left on its first setting, the tool decides by itself: if your list has several lines, each line is an item, so commas inside a line such as `Mumbai, Maharashtra` stay part of the item; if everything is on one line, it is split at commas, semicolons and tabs.",
      ],
      table: {
        caption: "The list Pune, O'Brien, 42 in each format",
        head: ["Format", "Result"],
        rows: [
          ["Comma-separated", "`Pune, O'Brien, 42`"],
          ["SQL IN list", "`('Pune', 'O''Brien', 42)`"],
          ["JSON array", '`["Pune", "O\'Brien", 42]`'],
          ["Semicolons", "`Pune; O'Brien; 42`"],
          ["Pipes", "`Pune | O'Brien | 42`"],
        ],
      },
    },
    {
      heading: "Quotes done properly for SQL and JSON",
      paragraphs: [
        "Wrapping values in quotes by hand goes wrong as soon as a value contains a quote itself. With single quotes, every `'` inside a value is doubled, as SQL requires, so `O'Brien` becomes `'O''Brien'` and your query still runs. MySQL also gives a backslash a meaning by default, so there write `\\\\` for each `\\` in your values. With double quotes, each value is written exactly as JSON expects, escaping quotes, backslashes and control characters, so the result of the JSON array preset always parses.",
        "No quotes on numbers leaves plain numbers such as `42` or `3.5` unquoted, which is what you want for numeric ID columns in a `WHERE id IN (...)` clause and for numbers in JSON. Values with leading zeros, letters or dashes, such as `007`, `A12` or `98-765`, always keep their quotes, so the zeros are never lost. If a column of plain numbers is stored as text in your database, untick the option to quote every value.",
      ],
    },
    {
      heading: "Custom separators and cleanup",
      paragraphs: [
        "The Separator box takes any text. Type `\\n` for a new line and `\\t` for a tab, so `,\\n` puts each value on its own line with a trailing comma, which is handy for long SQL lists. Choose round, square or curly brackets to wrap the whole list, and backtick quotes for MySQL column names.",
        "Trim spaces removes stray spaces around each value, and empty lines are always skipped. Tick Remove duplicates to keep each value once, and Sort A to Z to order the list, with numbers inside text sorted naturally. To add text before or after every item instead, such as a bullet or a URL prefix, use [Add Prefix and Suffix](/tools/add-prefix-and-suffix). To turn a whole CSV file into SQL insert statements, use [CSV to SQL](/tools/csv-to-sql).",
      ],
    },
  ],
  useCases: [
    "Turning a column of order IDs from Excel into an SQL `WHERE id IN (...)` list.",
    "Joining email addresses from a sheet with semicolons for the To field in Outlook.",
    "Converting a list of names into a JSON array for code or a config file.",
    "Splitting a comma-separated list of tags or keywords into one per line.",
  ],
  faq: [
    {
      question: "How do I convert an Excel column to a comma-separated list?",
      answer:
        "Copy the column, paste it here and keep Comma-separated selected. Each cell becomes one item, joined with a comma and a space. Copy the result from the right.",
    },
    {
      question: "How do I make an SQL IN list from a column?",
      answer:
        "Choose SQL IN list. Values are wrapped in single quotes, quotes inside them are doubled, numbers stay bare and the list is wrapped in brackets.",
    },
    {
      question: "Can it turn a comma-separated list into lines?",
      answer:
        "Yes. Paste the line, then choose One item per line. Items are split at commas, semicolons and tabs, and spaces around them are trimmed.",
    },
    {
      question: "What if my values contain commas?",
      answer:
        "Put one value per line. When the list has several lines, each line is one item, so commas inside it stay. With double quotes, the JSON output keeps them safely too.",
    },
  ],
});
