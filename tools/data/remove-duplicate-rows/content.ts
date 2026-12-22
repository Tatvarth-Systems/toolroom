import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your CSV, cells copied from Excel or Google Sheets, or drop a file. Press Sample to try it.",
    "Under Compare rows by, keep Every column to remove exact copies, or pick the columns that identify a record, such as email or phone.",
    "Leave Ignore upper / lower case and Ignore extra spaces ticked to catch near-identical entries.",
    "Choose whether the first or the last copy of each duplicate is kept.",
    "Check the rows kept and the rows removed, then copy or download either list.",
  ],
  sections: [
    {
      heading: "Clean lists before you use them",
      paragraphs: [
        "Duplicates creep into every list that is built over time: a customer who signed up twice, a lead imported from two campaigns, an order exported in two reports, a student registered by two teachers. Sending the same message twice annoys people, and duplicate rows inflate counts and totals in any report built on the file.",
        "This tool removes them in one step and, just as important, shows you exactly which rows it removed, so nothing disappears without you seeing it. Switch between Rows kept and Rows removed to check both lists, and download the removed rows too if you want a record of them.",
      ],
    },
    {
      heading: "Whole rows or key columns",
      paragraphs: [
        "With Every column selected, two rows are duplicates only when every cell matches. That is the safe choice for exports that were combined twice by mistake.",
        "Often the same person appears with small differences: a different city, a nickname, or an extra note. Pick the column that identifies a record, such as email, phone number, order ID, PAN or roll number, and rows count as duplicates whenever that column matches, whatever the other columns say. Pick two columns, such as name and date of birth, when neither alone is unique.",
      ],
      table: {
        caption: "Good key columns for common lists",
        head: ["List", "Compare by"],
        rows: [
          ["Newsletter or leads", "Email"],
          ["Customers or contacts", "Phone, or email"],
          ["Orders or invoices", "Order or invoice number"],
          ["Students or staff", "Roll number or employee ID"],
          ["Vendors", "GSTIN or PAN"],
        ],
      },
    },
    {
      heading: "Near-duplicates and which copy to keep",
      paragraphs: [
        "Ignore upper / lower case treats `ASHA@example.com` and `asha@example.com` as the same, which is right for email addresses and names. Ignore extra spaces ignores spaces at the start and end of a cell and treats double spaces as single, which catches entries typed by hand or pasted from documents. Neither option changes the data you download; they only affect the comparison.",
        "Keep First copy holds on to the earliest row, which suits sign-up lists where the first entry is the original. Keep Last copy holds on to the latest row, which suits exports where later rows carry newer details such as an updated address. Either way, the rows you keep stay in their original order.",
      ],
    },
    {
      heading: "Private, fast and spreadsheet-friendly",
      paragraphs: [
        "Customer and contact lists hold personal details, so the file is processed in your browser and never uploaded. Lists of a few hundred thousand rows are handled in moments on a typical laptop.",
        "The result keeps the separator of your file, or you can switch it, and the Excel marker option makes ₹ and non-English names display correctly when the file is opened in Excel. For deeper tidying, such as fixing spaces and dates in every cell, use the [CSV Cleaner](/tools/csv-cleaner). To combine several lists first, use the [CSV Merger](/tools/csv-merger).",
      ],
    },
  ],
  useCases: [
    "Marketers removing repeated email addresses before a campaign.",
    "Shop owners cleaning a customer list built from several billing exports.",
    "Analysts removing double-counted orders before totalling sales.",
    "School offices de-duplicating student lists sent by different teachers.",
    "Recruiters merging applicant lists without contacting anyone twice.",
  ],
  faq: [
    {
      question: "How do I remove duplicates from a CSV file?",
      answer:
        "Open or paste the file here. Exact duplicate rows are removed straight away, and you can download the cleaned file. Pick key columns to remove rows that share an email or phone number.",
    },
    {
      question: "Can I remove duplicates based on one column only?",
      answer:
        "Yes. Under Compare rows by, pick that column, such as email. Rows that share a value in it count as duplicates even if other columns differ.",
    },
    {
      question: "Can I see which rows were removed?",
      answer:
        "Yes. Switch Show to Rows removed to see every duplicate that was taken out, and download that list separately if you need a record.",
    },
    {
      question: "Does it change the rows that are kept?",
      answer:
        "No. Ignoring case and spaces only affects the comparison. The rows you keep are written exactly as they were, in their original order.",
    },
    {
      question: "Is this the same as Excel's Remove Duplicates?",
      answer:
        "It works on the same idea, but it can also ignore stray spaces, keep the last copy instead of the first, and show you the rows it removed, without opening Excel.",
    },
  ],
});
