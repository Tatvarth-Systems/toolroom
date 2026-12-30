import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "On the GST portal, open the return dashboard for the month and download GSTR-2B as Excel or JSON.",
    "Export the purchase register for the same month from your accounting software.",
    "Drop both files here and check that the right columns were found.",
    "Go through the lists, starting with the amounts that differ.",
    "Send the ready message to suppliers whose invoices are missing.",
  ],
  sections: [
    {
      heading: "Why match every month",
      paragraphs: [
        "You can claim input tax credit only for invoices your supplier has reported, and GSTR-2B is the list of those. An invoice in your books that isn't in it means credit you have to wait for. An invoice in it that isn't in your books may be a bill nobody entered.",
        "GSTR-2B is made around the 14th of the next month and doesn't change by itself later. If you accept or reject invoices in the Invoice Management System after that, generate it again and download the new file before you compare. That leaves a few days before GSTR-3B is due, which is when this comparison is worth most.",
      ],
    },
    {
      heading: "How invoices are matched",
      paragraphs: [
        "Exact lookups in Excel fail on small things: INV-001 against inv/001, or 42 against GST/2026-27/0042. The tool works in steps and says why it paired two entries.",
      ],
      table: {
        caption: "From sure to unsure",
        head: ["Step", "Result"],
        rows: [
          ["Same GSTIN, number and amounts within your tolerance", "Matched"],
          [
            "Same GSTIN and number, other amounts or other kind of GST",
            "Amounts differ",
          ],
          [
            "Same amounts, number written differently or one letter wrong",
            "Please check",
          ],
          [
            "Same amounts, dates up to 5 days apart, another number",
            "Please check",
          ],
          [
            "Same amounts and number, another GSTIN with the same PAN",
            "Please check",
          ],
        ],
      },
    },
    {
      heading: "What to do with each list",
      paragraphs: ["Every result has a usual cause and a next step."],
      table: {
        caption: "Common causes",
        head: ["You see", "Often because", "Do this"],
        rows: [
          [
            "Not in 2B",
            "Supplier filed late or as a sale to a consumer",
            "Ask the supplier, look again next month",
          ],
          [
            "Amounts differ",
            "Typing mistake, or freight on the bill",
            "Compare with the paper bill",
          ],
          [
            "Same total, other tax",
            "Wrong place of supply",
            "Ask the supplier to correct it",
          ],
          [
            "Entered twice",
            "Bill came by email and on paper",
            "Delete one entry",
          ],
          [
            "Not in books",
            "Bill never arrived, or wrong GSTIN",
            "Get the bill, or reject it on the portal",
          ],
        ],
      },
    },
    {
      heading: "What it reads and what it doesn't",
      paragraphs: [
        "It reads invoices (B2B) and credit and debit notes (B2B-CDNR). Credit notes are taken off. Lines of one invoice with different tax rates are added up. Amended documents, imports and credit from an input service distributor are not read, so check those sheets yourself.",
        "This tool is in beta. The portal publishes no list of its Excel columns, so the tool looks for the headings and shows what it chose. If a column is wrong, change it under Check the columns. The result helps you and your accountant, but the claim in GSTR-3B is yours to decide.",
        "Under each supplier you find a short message that lists the missing invoices with their dates and GST. Copy it into an email or WhatsApp and send it before the supplier files the next GSTR-1.",
      ],
    },
  ],
  useCases: [
    "Finding which suppliers hold up your credit before you file GSTR-3B.",
    "Checking a year of purchases before the annual return.",
    "Catching bills that were entered twice.",
    "Giving your accountant a clean list of open points.",
  ],
  faq: [
    {
      question: "Are my purchase data uploaded?",
      answer:
        "No. Both files are opened and compared in your browser. Supplier names, GSTINs and amounts never reach a server.",
    },
    {
      question: "Can I compare several months at once?",
      answer:
        "Yes, if both files cover the same months. Join the monthly files into one sheet first, for example with the [CSV merger](/tools/csv-merger). It also helps to find invoices reported a month late.",
    },
    {
      question: "Should I use GSTR-2A or GSTR-2B?",
      answer:
        "Use GSTR-2B for the claim, because later filings by suppliers don't change it. GSTR-2A keeps changing as suppliers file, which makes it useful for seeing if a missing invoice has arrived since.",
    },
    {
      question: "How long can I still claim a missed invoice?",
      answer:
        "Until 30 November after the end of the financial year, or until you file the annual return if that is earlier. The supplier has to report the invoice in time for that too.",
    },
    {
      question: "What tolerance should I set?",
      answer:
        "₹1 covers normal rounding. If your software rounds each line, ₹5 may be needed for long invoices. A higher value hides real mistakes, so raise it only as far as you must.",
    },
  ],
});
