import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a country for names, addresses and phone formats, and a starting set such as Customers, Orders or GST invoices.",
    "Edit the columns: rename them, change their type, set ranges, list choices or a share of empty cells, and add or remove columns.",
    "Set how many rows you need, up to 50,000. The same seed always gives the same data; press New seed for a fresh set.",
    "Pick CSV, JSON, JSON Lines or SQL, then copy the result or download it.",
  ],
  sections: [
    {
      heading: "Test data that looks like the real thing",
      paragraphs: [
        "Demos, load tests, spreadsheets for training and screenshots all need data, and copying real customer records into them is a privacy risk. Typing `test1`, `test2` by hand doesn't show how a screen copes with long names, empty phone numbers or a thousand orders. This generator makes believable rows in seconds, and nothing about real people goes anywhere.",
        "Each row is built around one person and one place, so the email matches the name, and the city, state and PIN code belong together. Choose India, the United States or the United Kingdom to get names, street styles, postcodes and phone formats from that country.",
      ],
    },
    {
      heading: "Indian formats built in",
      paragraphs: [
        "Most mock data tools only know American formats. Here Indian test data is a first-class choice: six-digit PIN codes that match their city, `+91` mobile numbers, company names ending in Pvt Ltd or LLP, PANs whose fourth letter marks a person, a company or an LLP, GSTINs whose state code matches the address and whose last character is a correct check digit, and UPI IDs on a made-up `@testbank` handle. A ready-made GST invoices set fills in invoice numbers for the financial year, buyers, GSTINs, place of supply and GST rates.",
        "These values pass format checks, which is what form validation and import scripts need, but they are not registered anywhere. To check a single GSTIN by hand, use the [GSTIN Validator](/tools/gstin-validator).",
      ],
    },
    {
      heading: "Column types",
      paragraphs: ["Every column has a type, and some types take options:"],
      table: {
        caption: "Available column types",
        head: ["Type", "Options and notes"],
        rows: [
          ["Names, email, phone, job, company", "Consistent within each row"],
          [
            "Street, city, state, postcode, country",
            "Matching for the chosen country",
          ],
          ["Whole number, decimal", "Minimum, maximum and decimal places"],
          ["Date, date and time", "From and to dates; written as ISO 8601"],
          ["Sequence", "A prefix and starting number, such as ORD-1001"],
          ["Pick from list", "Your comma-separated choices"],
          ["Pattern", "# for a digit, ? for a letter, * for either"],
          [
            "UUID, IP address, URL, words, sentence",
            "IPs and URLs use addresses reserved for documentation",
          ],
          ["PAN, GSTIN, UPI ID", "Indian formats with valid structure"],
        ],
      },
    },
    {
      heading: "Exports and repeatable results",
      paragraphs: [
        "CSV opens in Excel or Google Sheets. JSON keeps numbers and true/false values typed and writes empty cells as null, which suits API mocks and fixtures. JSON Lines puts one record per line for streaming imports, and SQL writes a CREATE TABLE and batched INSERT statements for MySQL, PostgreSQL, SQLite or SQL Server, the same way the [CSV to SQL](/tools/csv-to-sql) converter does. Because generation is seeded, a teammate who enters the same seed and columns gets identical rows, which makes bug reports and tests reproducible.",
      ],
    },
  ],
  useCases: [
    "Developers seeding a local database or writing fixtures for automated tests.",
    "QA teams checking forms and imports with Indian PIN codes, PANs and GSTINs.",
    "Trainers and teachers making practice spreadsheets without real personal data.",
    "Designers filling mock-ups and demos with believable names and numbers.",
  ],
  faq: [
    {
      question: "Is the generated data real?",
      answer:
        "No. Every value is random. Formats and check digits are correct so validation passes, but a match with a real person, phone number or business would be pure chance.",
    },
    {
      question: "Can I generate valid GSTIN numbers for testing?",
      answer:
        "Yes. Add a GSTIN column and each value gets a state code from the row's address, a PAN, an entity number, the letter Z and a correctly calculated check digit.",
    },
    {
      question: "How many rows can I generate?",
      answer:
        "Up to 50,000 rows at a time. Large sets are generated in your browser in a moment; for more, change the seed and generate another batch.",
    },
    {
      question: "Why do I get the same data every time?",
      answer:
        "The generator is seeded so results are repeatable. Press New seed, or type any number into Seed, to get a different set.",
    },
    {
      question: "Are the phone numbers safe to use?",
      answer:
        "US numbers use the 555-01xx range and UK numbers the 07700 900xxx range set aside for fiction. India has no such range, so don't call or message generated Indian numbers.",
    },
  ],
});
