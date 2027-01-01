import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Start my invoice to clear the example, then fill in your business and your customer.",
    "Choose what you are making: a tax invoice, a bill of supply, an export invoice, or an invoice without GST.",
    "Add each item with its quantity, price and GST rate. The totals and the tax split update as you type.",
    "Add your UPI ID or bank details if you want them on the bill.",
    "Read the Before you send it list, then download the PDF or print.",
  ],
  sections: [
    {
      heading: "Which document do you need?",
      paragraphs: [
        "Not every sale gets a tax invoice. What you give the customer depends on whether you are registered for GST and whether the sale carries tax.",
      ],
      table: {
        caption: "The right document for each kind of sale",
        head: ["Your situation", "Document", "Shows GST?"],
        rows: [
          [
            "Registered, selling taxable goods or services",
            "Tax invoice",
            "Yes",
          ],
          ["Registered, selling exempt items", "Bill of supply", "No"],
          ["Under the composition scheme", "Bill of supply", "No"],
          [
            "Exporting, or supplying an SEZ, under an LUT",
            "Export invoice",
            "No",
          ],
          [
            "Exporting, or supplying an SEZ, with IGST paid",
            "Export invoice",
            "IGST",
          ],
          ["Not registered for GST", "Plain invoice", "No"],
        ],
      },
    },
    {
      heading: "What a GST invoice must show",
      paragraphs: [
        "Rule 46 of the CGST Rules lists the details. For a sale to a registered business you need: your name, address and GSTIN; the customer's name, address and GSTIN; a serial number and date; the HSN or SAC code, description, quantity and unit; the taxable value after any discount; the rate and amount of each tax; the place of supply with its state, if it is in another state; the delivery address if different; whether reverse charge applies; and a signature.",
        "The form has a place for each of these, and the list above the preview tells you what is still missing. If a customer isn't registered, their name, address and state are only compulsory once the taxable value reaches ₹50,000. Services sold online or through an e-commerce operator are an exception: those invoices always need the customer's state.",
        "How many digits of HSN you need depends on last year's turnover: four up to ₹5 crore, six above that. Businesses up to ₹5 crore can leave the code off bills to unregistered customers.",
      ],
    },
    {
      heading: "Numbering your invoices",
      paragraphs: [
        "A GST invoice number can have up to 16 characters, using only letters, digits, hyphens and slashes. It must follow in order and not repeat within a financial year. `INV/26-27/001` is a common pattern because it starts afresh each April. Next invoice adds one to the number and keeps your own details, so you only fill in the new sale.",
        "You can run more than one series, say one for each shop, as long as each stays in order.",
        "Don't edit an invoice once the customer has it. To bring the amount down or up later, issue a [credit or debit note](/tools/credit-note-generator) that quotes the invoice number.",
      ],
    },
    {
      heading: "CGST and SGST, or IGST",
      paragraphs: [
        "You don't have to choose. The tool compares your state with the place of supply. If they match, it splits the tax into CGST and SGST. If they differ, it charges IGST. The state is read from each GSTIN, and the place of supply follows your customer unless you change it, for example when goods are delivered elsewhere.",
        "Where a customer gives you a GSTIN, the check digit is tested as you type. That catches typing mistakes, but not cancelled registrations. For a long list of customers, use the [GSTIN validator](/tools/gstin-validator).",
      ],
    },
    {
      heading: "Export invoices and LUT",
      paragraphs: [
        "Exports are zero-rated. Most small exporters and freelancers file a Letter of Undertaking (LUT) on the GST portal and bill without tax. The other way is to pay IGST and claim it back. Either way the invoice must carry a set sentence saying which one applies, along with the destination country. Pick your route and the sentence is added in the wording the rule gives.",
        "You can bill in dollars, euros, pounds and other currencies. Add an exchange rate and the total is also shown in rupees. Under Payment you get a place for your SWIFT code, which a foreign bank needs to send you money.",
      ],
    },
    {
      heading: "What this tool doesn't do",
      paragraphs: [
        "It can't make e-invoices. If your turnover has gone over ₹5 crore in any year since 2017-18, invoices to other registered businesses and for exports need an Invoice Reference Number from the government portal, and a PDF from here won't count as a valid invoice for those sales. From 1 January 2027 this also covers the invoices you make out yourself for reverse charge purchases from unregistered sellers and for imported services. It doesn't work out compensation cess either, and it doesn't file anything: you still report the sale in your GSTR-1.",
      ],
    },
  ],
  useCases: [
    "Freelancers sending a first GST invoice to a company client.",
    "Shops that need a proper bill now and then, not billing software.",
    "Composition dealers making a bill of supply with the required line at the top.",
    "Consultants and developers billing clients abroad under an LUT.",
    "Small factories printing three labelled copies to go with the goods.",
    "Home businesses without a GSTIN that still want a neat bill.",
  ],
  faq: [
    {
      question: "Is my invoice data uploaded anywhere?",
      answer:
        "No. The invoice and the PDF are made in your browser. Nothing is kept either, unless you turn on Remember on this device, which stores your details and draft in this browser only.",
    },
    {
      question: "Can I make a GST invoice without a GST number?",
      answer:
        "No. Only a registered business can charge GST or issue a tax invoice. Choose Invoice, not registered for GST, and you get a plain invoice with no tax columns.",
    },
    {
      question: "Does a GST invoice need a signature?",
      answer:
        "Yes, the supplier or someone authorised has to sign it. Rule 46 makes an exception for electronic invoices issued under the Information Technology Act. You can add a picture of your signature here, but that is not the same as a digital signature certificate.",
    },
    {
      question: "How many copies of an invoice should I print?",
      answer:
        "Three for goods: original for the recipient, duplicate for the transporter and triplicate for yourself. Two for services: original and duplicate. Choose the set under Copies and each one is labelled.",
    },
    {
      question: "How do I add delivery or packing charges?",
      answer:
        "Add them as another item. When you charge for delivery along with the goods, it usually takes the same GST rate as the goods.",
    },
    {
      question: "Can I write the invoice in Hindi or another Indian language?",
      answer:
        "Yes. The Download PDF button only handles English and other Latin, Greek and Cyrillic letters, so for Indian scripts press Print and choose Save as PDF. The tool tells you when that is needed.",
    },
    {
      question: "Why is my total rounded to a whole rupee?",
      answer:
        "Many Indian businesses round the final bill and show the difference as Round off, so that is the starting setting. Untick Round the total to the nearest rupee to keep the paise.",
    },
  ],
});
