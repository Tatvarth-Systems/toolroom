import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Start my invoice, then type your name, address and logo.",
    "Add the customer and choose the currency, the date and when payment is due.",
    "Pick No tax, Charge tax or Reverse charge. For VAT, GST or sales tax, type the name and rate you use.",
    "List what you sold with a quantity and a price. The totals add up as you type.",
    "Say how to pay you, then download the PDF or print it.",
  ],
  sections: [
    {
      heading: "What to put on an invoice",
      paragraphs: [
        "An invoice has one job: to get you paid without a question coming back. The person paying it often isn't the person who hired you. They need to see who you are, what the work was, how much it costs, when it is due and where to send the money.",
        "Give each invoice its own number and don't use one twice. INV-001, INV-002 and so on is enough. If your customer gave you an order number, add it, because many companies won't pay without it.",
      ],
      table: {
        caption: "What belongs on an invoice, and why",
        head: ["Part", "Why it is there"],
        rows: [
          ["Your name and address", "Shows who is asking to be paid"],
          ["Customer's name and address", "Shows who owes the money"],
          ["Number and date", "Lets both sides find it again"],
          ["Items, quantity and price", "Lets the customer check it"],
          ["Tax rate and amount", "Needed when you charge tax"],
          ["Payment date and bank details", "Tells them when and how to pay"],
        ],
      },
    },
    {
      heading: "Which tax should I choose?",
      paragraphs: [
        "If you aren't registered for a tax, you can't charge it, so choose No tax. That is where many freelancers start. In the US, services are often free of sales tax while goods usually aren't, and the rules differ by state.",
        "If you are registered, choose Charge tax and give your tax number. In the example, printed goods and design work come to $597. Sales tax at 8.25% adds $49.25, so the invoice is for $646.25. The same work in the UK with 20% VAT would be £716.40.",
        "Each item can have its own rate, for example a zero-rated book next to standard-rated work. For PST or QST in Canada, tick the box for a second tax.",
      ],
      formula: [
        "Tax = (Items − Discount) × Rate ÷ 100",
        "Total = Items − Discount + Tax",
      ],
    },
    {
      heading: "Invoicing a business in another country",
      paragraphs: [
        "Between businesses in different EU countries, the seller often leaves the VAT off a service and the customer reports it at home. This is called reverse charge. The invoice must say so, and it must show both VAT numbers. Choose Reverse charge and the wording is added for you.",
        "Ask for payment in a currency you agreed on, and add your bank's SWIFT code and your IBAN if you have one. When you ship goods to another country, customs wants a different paper as well: a [commercial invoice](/tools/commercial-invoice-generator). The button above carries your items over.",
      ],
    },
    {
      heading: "Rules that catch people out",
      paragraphs: [
        "In Australia, a business registered for GST must write “Tax invoice” on the page and give its ABN. From $1,000 the customer's name or ABN has to be there too. This page changes the heading for you when you charge tax in Australian dollars, and you can type any other heading, such as Rechnung or Facture.",
        "In some countries a PDF isn't enough for sales to other businesses, because the law asks for an electronic invoice in a set format. Italy and Poland are examples, and Germany follows in 2027 and 2028. This tool makes a PDF only. For a German customer, the [XRechnung generator](/tools/e-invoice-generator) writes the file they need. In India, GST has its own rules, so use the [GST invoice generator](/tools/gst-invoice-generator) there.",
      ],
    },
  ],
  useCases: [
    "Freelancers billing a client for hours or a finished project.",
    "Small shops and trades that need a proper bill without accounting software.",
    "Consultants who are paid in dollars, pounds or euros from abroad.",
    "Anyone sending a first invoice who wants to know what goes on it.",
  ],
  faq: [
    {
      question: "Is it really free, and is there a watermark?",
      answer:
        "Yes, it is free, and no, there isn't one. The PDF carries your name and logo only. You can make as many invoices as you like, without an account.",
    },
    {
      question: "Can I send an invoice without a registered company?",
      answer:
        "In most countries, yes. Use your own name and address. Sole traders and freelancers do this every day. You may still have to register for income tax, so check the rules where you live.",
    },
    {
      question: "What does net 30 mean?",
      answer:
        "The full amount is due 30 days after the invoice date. The buttons under the dates set this for you. Shorter terms such as 7 or 14 days are common for small jobs.",
    },
    {
      question: "Where are my invoices kept?",
      answer:
        "Nowhere, unless you tick Remember on this device. Then your business details and the current draft stay in this browser. Finished invoices aren't kept, so save every PDF.",
    },
    {
      question: "Can I use A4 and US Letter?",
      answer:
        "Yes. The tool starts with Letter for US and Canadian dollars and A4 for other currencies. You can change it under Paper.",
    },
    {
      question: "How do I show a deposit that was already paid?",
      answer:
        "Type it under Payment as Already paid. The invoice then shows the total, the deposit and the balance due.",
    },
  ],
});
