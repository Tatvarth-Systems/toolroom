import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste text with numbers in it: a bill, a bank statement, a report, a chat or an export.",
    "Choose how the numbers are written: 1,234.56 as in India, the UK and the US, or 1.234,56 as in much of Europe.",
    "Read the sum, average, smallest and largest under the list, and sort or remove duplicates if you need to.",
    "Copy the numbers as a column for a spreadsheet, or download a CSV with the line each number came from.",
  ],
  sections: [
    {
      heading: "Numbers the way people write them",
      paragraphs: [
        "Numbers in real text come with commas, currency signs, decimals and minus signs. The extractor reads Indian grouping such as `₹1,25,000` as well as international `125,000`, decimals such as `1,250.50`, percentages such as `12.5%` and negative amounts written `-₹829.40`, `₹-50` or with a proper minus sign `−5`. Each number is listed as it was written, with its currency sign or percent sign, and is read as its true value for the totals. Tick Plain numbers to list the values without grouping or symbols, such as `125000` and `-829.4`, which spreadsheets and calculators read without trouble.",
        "A hyphen joined to a word or a number is not a minus sign, so `SKU-42` gives 42 and a date such as `2024-01-05` gives 2024, 1 and 5. Numbers that are part of a code, such as `A4`, `H2O` or `MONSOON20`, are skipped by default because they are names rather than amounts; untick Skip codes to include them. Units after a number, as in `5kg` or `250ml`, don't stop it from being found.",
      ],
      table: {
        caption: "How written numbers are read",
        head: ["In the text", "Listed as", "Value"],
        rows: [
          ["`₹1,25,000`", "`₹1,25,000`", "125000"],
          ["`-₹829.40`", "`-₹829.40`", "-829.4"],
          ["`GST 5%`", "`5%`", "5"],
          ["`1.234,56 €` (Europe style)", "`1.234,56`", "1234.56"],
          ["`MONSOON20`", "Skipped by default", "20"],
        ],
      },
    },
    {
      heading: "Totals in one step",
      paragraphs: [
        "Under the list you see the sum, the average, the smallest and the largest of the numbers found. Copying amounts out of a PDF statement, an email or a chat and adding them in a calculator is slow and easy to get wrong; here the total updates as you paste. Sums are rounded to the decimal places of the numbers themselves, so `0.1` and `0.2` add up to `0.3` rather than a long tail of digits.",
        "The totals include every number listed, so check that the list holds only the numbers you want to add. A bill also contains quantities, dates and percentages, so for a clean total paste just the amounts column, or remove lines you don't need first. With Remove duplicates on, each value is counted once in the totals as well as the list.",
      ],
    },
    {
      heading: "Using the numbers elsewhere",
      paragraphs: [
        "The result is a column by default, which pastes straight into Excel or Google Sheets one number per cell. Choose Commas to get a single line for a formula or a message. The CSV download lists each number as a plain value, as written, and the line it came from, so you can trace it back in a long document; with Remove duplicates on, it also counts how many times each value appeared.",
        "Everything stays on your device, which matters for bank statements, invoices and salary data. To put numbered lines in order, use [Sort Lines](/tools/sort-lines) with its number sort, and to write an amount out in words for a cheque or invoice, use [Amount in Words](/tools/amount-in-words).",
      ],
    },
  ],
  useCases: [
    "Adding up the amounts in a bank statement or a list of expenses pasted from a PDF.",
    "Pulling prices out of a quotation or product list into a spreadsheet.",
    "Extracting measurements or scores from a report for analysis.",
    "Totalling figures shared in a chat or an email thread.",
  ],
  faq: [
    {
      question: "How do I extract numbers from text?",
      answer:
        "Paste the text into the box. Every number is listed on the right as written, with its total, average, smallest and largest below, ready to copy or download.",
    },
    {
      question: "Can it add up the numbers in my text?",
      answer:
        "Yes. The sum appears under the list as soon as you paste. Make sure only the numbers you want are in the text, since quantities and dates are counted too.",
    },
    {
      question: "Does it understand ₹1,25,000 and other Indian amounts?",
      answer:
        "Yes. Indian grouping, currency signs, decimals and negative amounts such as -₹500 are all read at their correct value.",
    },
    {
      question: "Why are some numbers missing?",
      answer:
        "Numbers stuck to a letter before them, such as A4 or MONSOON20, are skipped as codes. Untick Skip codes like A4 or H2O to include them.",
    },
  ],
});
