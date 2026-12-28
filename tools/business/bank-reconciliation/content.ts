import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Download the statement from net banking as Excel or CSV.",
    "Export the bank ledger for the same dates from your books.",
    "Drop in both files and check that money in and money out are the right way round.",
    "Enter both closing balances.",
    "Clear the lists until the statement shows no difference.",
  ],
  sections: [
    {
      heading: "Why the two balances differ",
      paragraphs: [
        "Your books and the bank rarely agree on a given day, and mostly nobody made a mistake. A cheque you wrote is in your books today and at the bank next week. A bank charge is at the bank first and in your books when someone notices.",
        "The reconciliation statement lists these gaps. Once they explain the whole difference, you know that both sides are complete.",
      ],
      formula: [
        "Bank balance = book balance + uncleared payments − receipts on the way + receipts not entered − charges not entered",
      ],
    },
    {
      heading: "An example",
      paragraphs: [
        "This is the sample on this page. The books say ₹2,55,070 and the bank says ₹2,58,775.",
      ],
      table: {
        caption: "From the books to the bank",
        head: ["Item", "Amount"],
        rows: [
          ["Balance in the books", "₹2,55,070"],
          ["Add: cheque to a printer, not cleared", "₹12,800"],
          ["Less: cheque deposited, not credited", "₹9,600"],
          ["Add: interest not entered", "₹412"],
          ["Less: bank charges not entered", "₹177"],
          ["Add: payment of ₹2,360 entered as ₹2,630", "₹270"],
          ["Balance at the bank", "₹2,58,775"],
        ],
      },
    },
    {
      heading: "How entries are matched",
      paragraphs: [
        "First come entries with the same amount and the same cheque or UTR number, however far apart the dates are. Next come equal amounts within the days you allow, the nearest dates first. Then the tool looks for the same number with another amount, which is often two digits swapped.",
        "Last, it tries sums: a cash deposit of ₹18,500 may be two days of counter sales. Up to four entries are added up. These pairs land in Please check, because different entries can give the same sum by chance.",
      ],
    },
    {
      heading: "Debit and credit look reversed",
      paragraphs: [
        "In a bank statement, a credit is money coming in. In your own ledger, the same receipt is a debit, because the bank account is something you own. The tool knows this and turns the columns around. If your export uses other headings, choose the columns by hand.",
      ],
    },
    {
      heading: "If a difference remains",
      paragraphs: [
        "Check first that both files start and end on the same day. Then compare the opening balances, because an old error moves every balance after it. If the rest can be divided by 9, look for swapped digits. If it is exactly twice an entry, that entry sits on the wrong side.",
      ],
    },
  ],
  useCases: [
    "Closing the month in a small business.",
    "Finding customers' payments that nobody entered.",
    "Checking which cheques are still open.",
    "Preparing the bank papers for your auditor.",
  ],
  faq: [
    {
      question: "My bank only gives a PDF. What can I do?",
      answer:
        "Turn it into a sheet first with [PDF to Excel](/tools/pdf-to-excel), look over the rows, and open the result here. Most banks also offer Excel or CSV in net banking, which is safer.",
    },
    {
      question: "Is my bank statement uploaded?",
      answer:
        "No. It is read and compared on your device. Close the tab and it is gone from the page. Nothing is saved.",
    },
    {
      question: "What about cheques from last month?",
      answer:
        "A cheque written last month and cleared this month is only in the statement. Add last month's open entries to your ledger export before you match, so they find their partner.",
    },
    {
      question: "How many days apart may the dates be?",
      answer:
        "Five days suit transfers and most cheques. For cheques sent by post use 10 to 15. With many payments of the same amount, a smaller number avoids wrong pairs.",
    },
    {
      question: "Does it work for a credit card or a wallet?",
      answer:
        "Yes. Any two lists with dates and amounts will do. For a card, a purchase is money out and your payment to the card is money in.",
    },
  ],
});
