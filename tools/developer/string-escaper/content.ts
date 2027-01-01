import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Escape to prepare plain text for code, or Unescape to read an escaped string.",
    "Pick where the text is going, such as JSON, SQL or Bash.",
    "Paste the text. Quotes, backslashes and line breaks are handled for that format.",
    "Untick Add quotes if your code already has the quotes around it.",
    "Copy the result, or press Swap to check that it reads back the same.",
  ],
  sections: [
    {
      heading: "The same text needs different escaping everywhere",
      paragraphs: [
        "A string is usually written between quotes, so a quote inside it has to be marked as part of the text. Every language has its own way of doing that, and using the wrong one gives you a syntax error at best. JSON puts a backslash in front of a double quote. Standard SQL doubles a single quote. Bash can't have a single quote inside single quotes at all, so the string is closed, an escaped quote is added, and it is opened again.",
      ],
      table: {
        caption: `How the text It's 5" \\ wide is written in each format`,
        head: ["Format", "Escaped"],
        rows: [
          ["JSON", '`"It\'s 5\\" \\\\ wide"`'],
          ["Standard SQL", "`'It''s 5\" \\ wide'`"],
          ["MySQL", "`'It\\'s 5\" \\\\ wide'`"],
          ["Bash", "`'It'\\''s 5\" \\ wide'`"],
          ["PowerShell", "`'It''s 5\" \\ wide'`"],
          ["CSV", '`"It\'s 5"" \\ wide"`'],
        ],
      },
    },
    {
      heading: "Escaping JSON strings",
      paragraphs: [
        "JSON doesn't allow a real line break or tab inside a string, and it only accepts a short list of backslash codes: `\\\"`, `\\\\`, `\\/`, `\\b`, `\\f`, `\\n`, `\\r`, `\\t` and `\\u` with four hex digits. The usual trouble is a Windows path: `C:\\temp` in JSON contains `\\t`, which is a tab. Escaped properly it becomes `C:\\\\temp`.",
        "Logs and message queues often carry JSON inside a JSON string, with every quote escaped. Unescape it here once to get the inner JSON back, then open it in the [JSON Formatter](/tools/json-formatter).",
      ],
    },
    {
      heading: "SQL: escape for reading, use parameters in code",
      paragraphs: [
        "Doubling single quotes makes a value such as `O'Brien` work in a query you run by hand. MySQL and MariaDB also treat the backslash as special by default, so there is a separate option for them. PostgreSQL, SQLite, SQL Server and Oracle use the standard form.",
        "In an application, don't build queries by joining escaped text. Pass values as parameters through your database library. That is the reliable protection against SQL injection, and it is easier to write.",
      ],
    },
    {
      heading: "Regular expressions and shell commands",
      paragraphs: [
        "To search for text exactly as written, characters such as `.`, `*`, `?`, `(` and `[` need a backslash, otherwise `1.5` also matches `125`. The regex option escapes everything with a special meaning, including `/`, so the pattern can go between slashes in JavaScript.",
        "For Bash the whole value goes in single quotes, where nothing is expanded: no variables, no `$(command)` and no backticks. That makes it the safest way to paste a password or JSON body into a command. PowerShell's single quotes work in a similar way, with an inner quote doubled. Curly quotes count there too, so they are doubled as well.",
      ],
    },
  ],
  useCases: [
    "Developers pasting a multi-line message or a Windows path into a JSON config file.",
    "Reading an error log where a JSON payload is buried in backslashes.",
    "Analysts running a one-off SQL query with names that contain apostrophes.",
    "DevOps engineers passing JSON or passwords to a shell command without surprises.",
  ],
  faq: [
    {
      question: "How do I escape double quotes in JSON?",
      answer:
        'Put a backslash before each one, so " becomes \\". Paste your text with JSON selected and every quote, backslash and line break is escaped for you.',
    },
    {
      question: "How do I unescape a JSON string full of backslashes?",
      answer:
        "Choose Unescape and JSON, then paste the string with or without its outer quotes. If the result still has backslashes before the quotes, it was escaped more than once, so press Swap, choose Unescape and it is read once more.",
    },
    {
      question: "How do I escape a single quote in SQL?",
      answer:
        "Write it twice: 'O''Brien'. This is the standard form and also works in MySQL. In application code, use query parameters instead.",
    },
    {
      question: "Does JavaScript escaping work for TypeScript and Node?",
      answer:
        "Yes, they share the same string rules. The result uses double quotes. If you put it in a template literal instead, also escape any backticks and any dollar sign followed by a brace.",
    },
    {
      question: "Is this the same as HTML escaping?",
      answer:
        "No. HTML uses entities such as &lt; in place of backslashes. Use the HTML Entity Encoder for text that will be shown on a web page.",
    },
  ],
});
