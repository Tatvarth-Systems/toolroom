import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose your database, because each one has its own quotes, comments and keywords.",
    "Paste a query or a whole script, or drop a `.sql` file.",
    "Pick capitals or lowercase for keywords, and the indentation you like.",
    "Copy the result, or switch to Minify to put the query on one line.",
  ],
  sections: [
    {
      heading: "Why formatted SQL is easier to get right",
      paragraphs: [
        "A query copied from a log or built by code arrives as one long line. Laid out with one clause per line, its shape is visible: which tables are joined, on what, and which conditions belong together. Many mistakes show up at that moment, such as a join without its condition or an OR that needed brackets.",
        "Formatting changes line breaks, spaces and, if you ask for it, the case of keywords. Table names, column names, values and comments stay as you wrote them, so the query returns the same rows.",
      ],
    },
    {
      heading: "Choose the right database",
      paragraphs: [
        "SQL is one language with many dialects. Standard SQL suits simple queries, but it stops at anything that belongs to one product, such as `::` casts in PostgreSQL or square brackets in SQL Server. If you see an error on a query that works in your database, the wrong dialect is the usual reason.",
      ],
      table: {
        caption: "Signs that tell you which dialect a query uses",
        head: ["In the query", "Database"],
        rows: [
          ["`total::numeric`, `$1`, `->>`", "PostgreSQL"],
          ["`` `orders` ``, `# comment`", "MySQL or MariaDB"],
          ["`[Order Details]`, `TOP 10`, `GO`", "SQL Server"],
          ["`NVL(a, b)`, `q'[…]'`, `FROM dual`", "Oracle"],
          ["`` `project.dataset.table` ``", "BigQuery"],
        ],
      },
    },
    {
      heading: "Queries from code, with placeholders",
      paragraphs: [
        "Queries in an application rarely hold their real values. The formatter leaves the common placeholders alone: `?`, `:name`, `$1`, `@id`, `%s`, `%(name)s`, `${value}`, `#{value}` and `{{ value }}`. That covers most drivers, MyBatis, and the simple expressions in dbt models. Which of the shorter ones are understood depends on the dialect.",
        "Template blocks such as `{% if %}` are a language of their own and can't be read as SQL. Take them out first, or format the compiled query.",
      ],
    },
    {
      heading: "Minifying a query",
      paragraphs: [
        "Minify removes comments and line breaks so a query fits into a config value, a URL or one line of a log. It follows the quoting rules of the dialect, so spaces inside text are safe. Optimizer hints such as `/*+ INDEX(t) */` are kept, because the database reads them. Oracle's `--+` hints are written in this form too, as they need a line of their own. `GO` lines in SQL Server scripts stay as well.",
        "It won't make a query run faster, as the database ignores spacing anyway. To place a query inside a string in your code, use the [String Escaper](/tools/string-escaper) afterwards.",
      ],
    },
  ],
  useCases: [
    "Developers reading a query that an ORM wrote to the log.",
    "Analysts tidying a long report query before sharing it.",
    "Reviewers comparing two versions of a query in the same layout.",
    "Database administrators cleaning up a script they inherited.",
  ],
  faq: [
    {
      question: "How do I format a SQL query online?",
      answer:
        "Paste it on the left and choose your database. The formatted query appears on the right at once, ready to copy or download.",
    },
    {
      question: "Is it safe to paste company queries here?",
      answer:
        "The query is formatted by your browser and isn't uploaded or saved. You can check that in the Network tab of your browser's developer tools.",
    },
    {
      question: "Why does it say Unexpected, when my query works?",
      answer:
        "Usually another database is selected, so check that first. Otherwise look just before the place it names for a quote or bracket that isn't closed.",
    },
    {
      question: "Does it check that my query is correct?",
      answer:
        "Only in part. It notices unclosed quotes and brackets, but it doesn't know your tables and won't catch a misspelt column or keyword.",
    },
    {
      question: "Should SQL keywords be in capitals?",
      answer:
        "It is a matter of taste, since databases ignore the case of keywords. Capitals help where there is no colour, such as in logs and emails. What matters is that a team does it one way.",
    },
  ],
});
