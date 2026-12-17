import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Start my proforma, then fill in your business and the customer.",
    "Choose whether it carries GST, is for export, or has no tax.",
    "Add the items, freight and any other charges that will be on the final bill.",
    "Under Payment, set the advance if you don't want the full amount yet, and add your bank details.",
    "Download the PDF. After the goods or work go out, press Make the invoice.",
  ],
  sections: [
    {
      heading: "What a proforma invoice is for",
      paragraphs: [
        "A proforma looks like an invoice but comes before the sale. It tells the buyer what the bill will say, so they can pay an advance, get the purchase approved or ask their bank to send money abroad. Many company accounts teams and almost all overseas buyers want one before they pay.",
        "It doesn't record a sale. You don't report it in your GST return, you don't count it as income, and the buyer can't claim input tax credit on it. The PDF from this tool says so in plain words near the bottom.",
      ],
    },
    {
      heading: "Proforma invoice and tax invoice compared",
      paragraphs: [
        "Sending the wrong one causes trouble at filing time. This is how they differ.",
      ],
      table: {
        caption: "What each document does",
        head: ["", "Proforma invoice", "Tax invoice"],
        rows: [
          [
            "When you send it",
            "Before the goods or work",
            "When goods leave, or within the time allowed for services",
          ],
          ["GST return", "Not reported", "Reported in GSTR-1"],
          [
            "Buyer's input tax credit",
            "Can't be claimed",
            "Can be claimed, if the buyer qualifies",
          ],
          [
            "Number",
            "Any series you like",
            "In order, never repeated in a financial year",
          ],
          [
            "Can you change it?",
            "Yes, send a new one",
            "Only with a credit or debit note",
          ],
        ],
      },
    },
    {
      heading: "Proforma invoices for export",
      paragraphs: [
        "An overseas buyer uses the proforma to place the order, open a letter of credit or arrange an import permit, so details matter more than on a local bill. Include the delivery term, such as FOB or CIF with the port, how the goods are packed, the country of origin if the buyer asks, and how long production takes. The details line under each item and the terms box are the places for these.",
        "Choose the currency and add your SWIFT code under Payment. The example bills 600 sets at $4.20 and $380 of freight, which makes $2,900. With a 50% advance, it asks for $1,450 now.",
      ],
    },
    {
      heading: "When the advance arrives",
      paragraphs: [
        "Money received against a proforma isn't a sale yet, but GST may still apply. For services, tax is due when you receive the advance. For goods, the government dropped tax on advances in November 2017, so it waits until the invoice.",
        "Give the customer a receipt voucher for the advance. The [payment receipt generator](/tools/payment-receipt-generator) makes one and works out the tax inside the amount.",
      ],
    },
    {
      heading: "Turning it into the final invoice",
      paragraphs: [
        "Don't just rename the proforma. The final bill needs a number from your invoice series and the date of the actual sale. Make the invoice gives you both, keeps your items and customer, and notes the proforma number as the reference. Check the quantities first if you sent more or less than planned, and enter the advance under Already received so that only the balance is asked for.",
      ],
    },
  ],
  useCases: [
    "Exporters sending an overseas buyer something to raise payment against.",
    "Suppliers who want part of the money before they buy material.",
    "Agencies whose clients need approval before a purchase.",
    "Training institutes and event organisers billing companies in advance.",
    "Machinery sellers whose buyers need a document for a bank loan.",
  ],
  faq: [
    {
      question: "Is it proforma or performa invoice?",
      answer:
        "Proforma, from the Latin for “as a matter of form”. Performa is a common misspelling in India, and people mean the same document.",
    },
    {
      question: "Can a proforma invoice show GST?",
      answer:
        "Yes. Showing it helps the buyer plan for the full amount. It is only a preview of the tax. Nothing is charged until you issue the tax invoice.",
    },
    {
      question: "Can the buyer claim input tax credit on a proforma?",
      answer:
        "No. Credit needs a tax invoice or another document listed in the GST rules, and a proforma isn't one of them.",
    },
    {
      question: "Can I cancel a proforma invoice?",
      answer:
        "Yes, and you don't need a credit note. Tell the buyer it no longer stands, or let its validity date pass. If you have taken an advance, return it and give a refund voucher if you had issued a receipt voucher.",
    },
    {
      question: "Does it need a signature or stamp?",
      answer:
        "No rule requires one. Banks and overseas buyers often ask for it, so you can add a picture of your signature or print it and sign by hand.",
    },
    {
      question: "Is a proforma invoice proof of payment?",
      answer:
        "No. It only asks for money. Once the customer pays, give them a receipt.",
    },
  ],
});
