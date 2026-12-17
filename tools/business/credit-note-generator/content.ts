import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose credit note if the customer owes less than the invoice, or debit note if they owe more.",
    "Say what kind of invoice it was, so the right tax columns show.",
    "Enter the original invoice number and date, and pick the reason.",
    "List only what changed: the goods returned, or the difference in price. Use the same GST rate as the invoice.",
    "Check the total, then download the PDF and send it to the customer.",
  ],
  sections: [
    {
      heading: "Credit note or debit note?",
      paragraphs: [
        "Both correct an invoice you have already sent. Under GST the seller issues both. A buyer's own “debit note” for returned goods is only a request, and doesn't change anybody's tax.",
      ],
      table: {
        caption: "Which note fixes which problem",
        head: ["What went wrong", "Note"],
        rows: [
          ["Customer returned goods", "Credit note"],
          ["You charged too high a price or GST rate", "Credit note"],
          ["Goods or service fell short of what was agreed", "Credit note"],
          ["You gave a discount after the sale", "Credit note"],
          ["You charged too low a price or GST rate", "Debit note"],
        ],
      },
    },
    {
      heading: "What the note must show",
      paragraphs: [
        "Rule 53 asks for your name, address and GSTIN, the words credit note or debit note, a serial number of up to 16 characters, the date, the customer's details, the number and date of the original invoice, the taxable value, the GST rate and the tax being credited or debited, and a signature.",
        "Keep notes in their own series, such as `CN/26-27/001`. One note can cover several invoices to the same customer from one financial year. Type all the invoice numbers in the box and put each date in the notes.",
      ],
    },
    {
      heading: "A worked example",
      paragraphs: [
        "You sold 500 cartons at ₹18.50 plus 5% GST. Sixty came back crushed. The credit note covers only those sixty: ₹1,110 of value and ₹55.50 of GST. That is ₹1,165.50, or ₹1,166 after rounding to the nearest rupee.",
        "If the fault is in the price and not the quantity, enter the difference. Billed 500 at ₹18.50 when the agreed price was ₹17? Make it 500 at ₹1.50.",
      ],
      formula: [
        "Taxable value to credit = quantity × rate",
        "GST to credit = taxable value × GST rate ÷ 100",
      ],
    },
    {
      heading: "The 30 November deadline",
      paragraphs: [
        "To lower your GST, a credit note must go into your return by 30 November after the end of the financial year of the sale, or before you file the annual return for that year if that is sooner. An invoice from June 2026 falls in 2026-27, so the last date is 30 November 2027.",
        "After that you can still reduce what the customer owes you, but you can't take back the tax. The tool warns you when the dates are past the limit. Debit notes have no such cut-off, because they add tax.",
      ],
    },
    {
      heading: "The customer has to act too",
      paragraphs: [
        "If your customer is registered and claimed credit on the invoice, they have to reverse that part. You can't reduce your own tax if they don't. Send the note quickly and ask them to accept it on the GST portal.",
        "Discounts given after the sale became easier on 1 November 2026. Earlier, the discount had to be agreed before the sale and linked to each invoice. Now it is enough that you issue a credit note and the customer reverses the credit that goes with it.",
      ],
    },
  ],
  useCases: [
    "Sellers whose customer sent back damaged or extra goods.",
    "Distributors passing on a year-end or volume discount.",
    "Accountants fixing an invoice with the wrong GST rate.",
    "Service businesses giving money off for work that fell short.",
    "Anyone who billed too little and needs a debit note for the rest.",
  ],
  faq: [
    {
      question: "Can I just cancel or edit the invoice instead?",
      answer:
        "Not once it has gone to the customer and into your return. A credit note leaves both documents on record. If you haven't reported the invoice yet, ask your accountant whether you can simply cancel it.",
    },
    {
      question: "Does the buyer or the seller issue a credit note?",
      answer:
        "The seller. If a buyer returns goods, they can send them back with a delivery challan, and the seller then issues the credit note.",
    },
    {
      question: "Do I need a credit note for a bad debt?",
      answer:
        "No. GST allows a credit note for returns, overcharging, shortfalls and discounts. A customer who doesn't pay isn't on that list, so the tax stays paid.",
    },
    {
      question: "Can one credit note cover many invoices?",
      answer:
        "Yes, if they are to the same customer and from the same financial year. List all the invoice numbers and dates on it.",
    },
    {
      question: "Can I refund the customer in cash instead?",
      answer:
        "Yes. The note records that they are owed the money. You can refund it, set it off against other dues or keep it for the next order. Say which in the notes.",
    },
    {
      question: "Can I issue a credit note without GST?",
      answer:
        "Yes. If you aren't registered, choose I'm not registered for GST, and the tax columns go. It works as a simple record between you and the customer.",
    },
  ],
});
