import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your CSV or drop a file onto the input. Press Sample to see an example.",
    "Choose your database: MySQL or MariaDB, PostgreSQL, SQLite or SQL Server.",
    "Set the table name. When you open a file, it is suggested from the file name.",
    "Choose whether to include CREATE TABLE or DROP TABLE, and how many rows go in each INSERT.",
    "Copy the SQL into your database client, or download it as a `.sql` file and run it.",
  ],
  sections: [
    {
      heading: "From a spreadsheet to a database table",
      paragraphs: [
        "Loading a CSV into a database usually means writing a CREATE TABLE statement by hand, then either fighting with the database's own import command or writing a script. This converter does both parts for you. It reads the header row for column names, looks at every value to pick a column type, and writes INSERT statements for all the rows, ready to paste into a client such as MySQL Workbench, pgAdmin, DBeaver, DB Browser for SQLite or SQL Server Management Studio.",
        "It is also handy for small jobs: seeding a development database, adding a lookup table of states or GST rates, or reproducing a bug with real rows. The SQL is plain text, so you can read and edit it before running it.",
      ],
    },
    {
      heading: "How column types are chosen",
      paragraphs: [
        "A column becomes an integer when every non-empty value is a whole number, switching to BIGINT when a value passes 2,147,483,647. Decimal values get a DECIMAL or NUMERIC type with enough digits for the largest value, and values with an exponent, such as `1.5e30`, a floating-point type. Columns of only `true` and `false` become booleans, and ISO dates such as `2026-01-31` become DATE, or a date-time type when there is a time as well. Times with a zone, such as `10:15:00Z`, get a type that keeps the zone in PostgreSQL and SQL Server and stay text in MySQL and SQLite. Everything else is text.",
        "Values with leading zeros stay text so the zeros aren't lost, and columns whose header says they hold codes, such as PIN, ZIP, phone, mobile, PAN or GSTIN, are always text, because they are identifiers rather than amounts. Untick Detect number, date and boolean columns to make every column text, which is the safest choice when you'd rather set the types yourself.",
      ],
      table: {
        caption: "Column types in each database",
        head: ["Values", "MySQL", "PostgreSQL", "SQLite", "SQL Server"],
        rows: [
          ["Whole numbers", "INTEGER", "INTEGER", "INTEGER", "INTEGER"],
          [
            "Decimals",
            "DECIMAL(p, s)",
            "NUMERIC(p, s)",
            "REAL",
            "DECIMAL(p, s)",
          ],
          ["true / false", "BOOLEAN", "BOOLEAN", "INTEGER", "BIT"],
          ["Dates", "DATE", "DATE", "TEXT", "DATE"],
          ["Text", "VARCHAR or TEXT", "TEXT", "TEXT", "NVARCHAR"],
        ],
      },
    },
    {
      heading: "Safe quoting for each database",
      paragraphs: [
        "Every table and column name is quoted the way the database expects: backticks for MySQL, square brackets for SQL Server and double quotes for PostgreSQL and SQLite. That lets headers with spaces, capitals or reserved words such as `order` work without errors.",
        "Text values are escaped so a value can never break out of its string. Apostrophes are doubled, as in `'O''Brien'`. MySQL also treats a backslash as an escape character by default, so backslashes are doubled there too. SQL Server strings get the `N` prefix, which keeps Hindi, Tamil and other non-Latin text intact in NVARCHAR columns. Empty cells become NULL. With Empty cells as NULL off, text columns get an empty string instead; number, date and true / false columns can't hold one, so there it stays NULL.",
      ],
    },
    {
      heading: "Batches and large files",
      paragraphs: [
        "One INSERT statement per row is easy to read but slow to run. Grouping rows, 100 or 1,000 to a statement, is much faster. SQL Server refuses more than 1,000 rows in one VALUES list, so batches are capped there automatically. For very large files, a database's own bulk loader, such as `LOAD DATA`, `COPY` or `BULK INSERT`, will be faster still.",
        "The CSV is read and the SQL is written in your browser; nothing is uploaded or connected to a database. Need to tidy the data first? Look at it in the [CSV Viewer](/tools/csv-viewer), or start from a spreadsheet with [Excel to CSV](/tools/excel-to-csv).",
      ],
    },
  ],
  useCases: [
    "Developers seeding a local or test database from a spreadsheet.",
    "Analysts loading a one-off export into PostgreSQL or SQLite to query it with SQL.",
    "Adding lookup tables, such as states, categories or tax rates, to an app's database.",
    "Students practising SQL on a dataset they downloaded as CSV.",
    "Moving a small table between two different database systems.",
  ],
  faq: [
    {
      question: "How do I convert a CSV file to SQL INSERT statements?",
      answer:
        "Paste or open the CSV, pick your database and table name, and the CREATE TABLE and INSERT statements appear immediately. Copy them or download a .sql file.",
    },
    {
      question: "Which databases are supported?",
      answer:
        "MySQL and MariaDB, PostgreSQL, SQLite and Microsoft SQL Server. Each gets its own quoting, string escaping and column type names.",
    },
    {
      question: "Will apostrophes or commas in my data break the SQL?",
      answer:
        "No. The CSV is parsed properly, so commas inside quoted cells stay in one value, and apostrophes are escaped by doubling them.",
    },
    {
      question: "Can I choose the column types myself?",
      answer:
        "Untick Detect number, date and boolean columns to make every column text, then edit the CREATE TABLE statement before running it. The INSERT statements work with either.",
    },
    {
      question: "Does this connect to my database?",
      answer:
        "No. It only writes SQL text in your browser. You run the statements yourself in your own database client, and your data is never uploaded.",
    },
  ],
});
