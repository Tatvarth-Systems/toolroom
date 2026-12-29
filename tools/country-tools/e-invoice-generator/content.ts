import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press the start button and fill in your business with address, phone, email and VAT ID or tax number.",
    "Add the customer and the buyer reference. A public office gives you a Leitweg-ID for this.",
    "Choose how VAT works for this sale, then list the items with quantity, unit and price.",
    "Add your IBAN and the day payment is due. The page tells you what is still missing.",
    "Download the XML and send it by email or through the portal your customer names.",
  ],
  sections: [
    {
      heading: "Do I have to send an e-invoice?",
      paragraphs: [
        "The German rule covers sales between two businesses that are both based in Germany. It arrives in steps, and there are exceptions. If you are abroad and invoice a German company, the duty doesn't apply to you, though a large customer may still ask for one.",
      ],
      table: {
        caption: "When German sellers must send e-invoices to other businesses",
        head: ["From", "Who"],
        rows: [
          ["1 January 2025", "Everyone must be able to receive them"],
          [
            "1 January 2027",
            "Sellers with more than €800,000 of turnover in 2026",
          ],
          ["1 January 2028", "All other sellers"],
          [
            "No duty to send",
            "Small businesses under § 19 UStG, invoices up to €250, sales to consumers",
          ],
        ],
      },
    },
    {
      heading: "What an XRechnung is",
      paragraphs: [
        "It is the German version of the European standard EN 16931: one XML file with fixed places for every detail. There is no page to look at, so the recipient's software shows it in its own way. This tool writes version 3.0 and gives you a PDF to read alongside it.",
        "XRechnung asks for more than a paper invoice does. A contact person, a phone number, an email address and a buyer reference are all required. If one is missing, the recipient's system sends the file back. That is why the download only opens when everything is filled in.",
      ],
    },
    {
      heading: "Which VAT option fits",
      paragraphs: [
        "Most sales within Germany use 19% or 7%. The other choices set the VAT to zero and write the legal reason into the file, in German.",
        "In the example, 16 hours at €85 with 19% and 200 catalogs at €3.40 with 7% come to €2,040.00 before VAT. VAT is €258.40 and €47.60, so €2,346.00 is due. VAT is rounded once for each rate, as the standard wants it, and not for each item.",
      ],
      table: {
        caption: "VAT options in the generator",
        head: ["Choice", "Use it when"],
        rows: [
          ["Charge German VAT", "You sell in Germany with 19%, 7% or 0%"],
          ["Small business", "You charge no VAT under § 19 UStG"],
          [
            "Reverse charge",
            "Your customer owes the VAT, as with some building work",
          ],
          [
            "Goods to the EU",
            "You ship goods to a business in another EU country",
          ],
          ["Export", "You ship goods out of the EU"],
        ],
      },
    },
    {
      heading: "Before you send the first one",
      paragraphs: [
        "This tool is in beta. Test files for every VAT option passed the official validator of KoSIT, the office behind XRechnung. Your customer's system may have rules of its own, so send the first invoice early and ask if it arrived.",
        "Open the finished file in the [e-invoice viewer](/tools/e-invoice-viewer) to see what the other side sees. The tool doesn't write ZUGFeRD PDFs, and it doesn't send anything through the Peppol network. For customers outside Germany, a normal PDF from the [invoice generator](/tools/invoice-generator) is usually fine.",
      ],
    },
  ],
  useCases: [
    "Freelancers whose first public client asks for an XRechnung with a Leitweg-ID.",
    "Small companies whose customer no longer accepts PDF invoices.",
    "Businesses that send a few e-invoices a year and don't want a subscription.",
    "Developers who need a correct sample file for testing.",
  ],
  faq: [
    {
      question: "What is a Leitweg-ID and where do I get it?",
      answer:
        "It is a number that brings your invoice to the right desk in a public office. The office gives it to you with the order. You can't look it up or make it yourself, so ask your contact there if it is missing.",
    },
    {
      question: "What do I enter as buyer reference for a company?",
      answer:
        "Whatever helps your customer sort the invoice: an order number, a cost center or the name of the person who ordered. The field must not be empty.",
    },
    {
      question: "Can a Kleinunternehmer use this?",
      answer:
        "Yes. Choose Small business and the file says that no VAT is due under § 19 UStG. You don't have to send e-invoices, but you do have to be able to receive them.",
    },
    {
      question: "Is the PDF valid too?",
      answer:
        "No, it is a copy for reading. The XML file is the invoice. Send the XML, and keep it for eight years.",
    },
    {
      question: "Is what I type stored or sent?",
      answer:
        "It isn't sent anywhere. Your browser writes the file. If you tick Remember on this device, your business details and the draft stay in this browser until you delete them.",
    },
    {
      question: "How do I correct an invoice I already sent?",
      answer:
        "Choose Credit note to cancel it, or Corrected invoice to replace it, and enter the number of the first one. Give the new document its own number.",
    },
  ],
});
