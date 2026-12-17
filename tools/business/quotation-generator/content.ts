import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Start my quotation, then fill in your business and the customer.",
    "Add each item or service with its price. Put sizes, materials and what is included in the details box.",
    "Set the date the price stands until. It starts at 15 days.",
    "Under Payment, type an advance percentage if you need money before you start, and add your UPI ID.",
    "Download the PDF. When the customer agrees, press Make the invoice to carry the details over.",
  ],
  sections: [
    {
      heading: "What a good quotation settles",
      paragraphs: [
        "Most quarrels over a job start with something the quotation left out. The customer thought delivery was included. You thought two rounds of changes meant two, not five. A quotation is the cheapest place to settle this, because nothing has been spent yet.",
        "Write what you will supply, how much of it, the price of each, whether GST is extra, when it will be ready and what happens if the customer asks for more. If something is not included, say so. The terms in the example on this page show the idea.",
      ],
    },
    {
      heading: "Quotation, estimate or proforma invoice?",
      paragraphs: [
        "The three get mixed up, but customers expect different things from each.",
      ],
      table: {
        caption: "How the three documents differ",
        head: ["Document", "What it tells the customer", "Use it when"],
        rows: [
          [
            "Estimate",
            "A rough cost that may change",
            "You can't know the full work yet",
          ],
          [
            "Quotation",
            "A fixed price until a set date",
            "The work is clear and they are deciding",
          ],
          [
            "Proforma invoice",
            "What the bill will be, please pay or arrange payment",
            "They have agreed and need paper to pay against",
          ],
        ],
      },
    },
    {
      heading: "Show the price with GST or without?",
      paragraphs: [
        "If you are registered, show both. Business customers look at the price before tax, since they can usually claim the GST back. Households look at the final figure, and feel misled if 18% turns up later. Quotation with GST lists the price before tax, then the tax, then the total.",
        "If you aren't registered you can't charge GST, so pick Quotation without GST. If your registration is under way, say in the terms that GST will be added if it applies on the date of the invoice.",
      ],
    },
    {
      heading: "Asking for an advance",
      paragraphs: [
        "Type the share you want up front and the quotation shows the amount in rupees. Your bank details and a UPI code for that amount appear too. Leave it blank and the quotation carries no payment details at all, since nothing is due yet.",
        "In the example, the order comes to ₹40,680 with GST, so a 40% advance is ₹16,272. When the money arrives, give a [payment receipt](/tools/payment-receipt-generator). If it is for a service and you are registered for GST, that receipt should be a receipt voucher, because tax is due on the advance.",
      ],
      formula: ["Advance = total with GST × advance % ÷ 100"],
    },
    {
      heading: "After the customer says yes",
      paragraphs: [
        "Ask for a reply in writing, a signed copy or a purchase order. The PDF has a line where the customer can sign to accept. Then press Make the invoice. Your items, prices and customer carry over, and the quotation number goes in as the reference. The details pass from one page to the other inside your browser.",
      ],
    },
  ],
  useCases: [
    "Printers, fabricators and carpenters pricing a custom job.",
    "Freelancers who want the scope agreed before starting.",
    "Contractors asking for part payment before buying material.",
    "Traders answering an enquiry that needs a written price the same day.",
    "Event and catering businesses giving one price per plate or per day.",
  ],
  faq: [
    {
      question: "How long should a quotation be valid?",
      answer:
        "Fifteen to thirty days suits most work. Go shorter when your material prices move quickly, such as steel, paper or gold. Always print a date, or a customer may hold you to an old price.",
    },
    {
      question: "Is a quotation legally binding?",
      answer:
        "It can be. If you quote a fixed price and the customer accepts it before the date runs out, you will usually be expected to honour it. If the price may change, say so on the quotation or call it an estimate.",
    },
    {
      question: "Do I need to put my GSTIN on a quotation?",
      answer:
        "No GST rule asks for it, because a quotation isn't a tax document. Registered businesses usually show it anyway, so the buyer knows that they will get a tax invoice.",
    },
    {
      question: "Does a quotation need a serial number?",
      answer:
        "Not by law. Numbering them still helps you find one when a customer calls about it, and the number can go on the invoice later.",
    },
    {
      question: "Can I quote in dollars or euros?",
      answer:
        "Yes. Choose Quotation for a customer abroad and pick the currency. You can add an exchange rate if you also want the total in rupees.",
    },
    {
      question: "Will the customer see ToolRoom on the quotation?",
      answer:
        "No. The PDF carries your name, logo and colour only. There is no watermark or link.",
    },
  ],
});
