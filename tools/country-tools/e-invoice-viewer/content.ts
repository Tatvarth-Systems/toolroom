import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the XML or PDF file you received onto the page, or choose it from your device.",
    "Read the invoice. It looks like a paper one, with the items, the VAT and the amount due.",
    "Look at the checks beside it. They add up the sums again and test the IBAN.",
    "Save it as a PDF, print it, or take out the files that came with it.",
    "Keep the file you received as well. The XML is the invoice, and the PDF is only a copy to read.",
  ],
  sections: [
    {
      heading: "Why did I get an XML file instead of a PDF?",
      paragraphs: [
        "Your supplier sent an e-invoice. The amounts, the VAT and the bank details are written for software, so an accounting program can book them without anyone typing. Opened in a browser or a text editor, the same file is a wall of tags.",
        "More of these are on their way. Since January 2025, companies in Germany have to be able to receive them from each other. From January 2027, sellers with more than €800,000 of turnover in the year before must also send them, and from 2028 nearly everyone else.",
      ],
    },
    {
      heading: "Which formats open here",
      paragraphs: [
        "They all follow the European standard EN 16931, but they are written in two different XML languages, UBL and CII. The badge above the checks says which one you have.",
      ],
      table: {
        caption: "E-invoice formats and how they arrive",
        head: ["Format", "Used in", "What you get"],
        rows: [
          ["XRechnung", "Germany, above all for public offices", "XML file"],
          ["ZUGFeRD", "Germany", "PDF with XML inside"],
          [
            "Factur-X",
            "France, the same format as ZUGFeRD",
            "PDF with XML inside",
          ],
          ["Peppol BIS Billing", "Many countries in Europe", "XML file"],
        ],
      },
    },
    {
      heading: "When the PDF and the data don't agree",
      paragraphs: [
        "A ZUGFeRD file has two versions of one invoice: a page for people and data for programs. They should be the same. If they aren't, German tax practice goes by the data. This viewer shows the data, so compare it with the page when a large sum is at stake.",
        "Two small ZUGFeRD profiles, Minimum and Basic WL, leave the items out. They don't count as an e-invoice in Germany, and the viewer warns you about them.",
      ],
    },
    {
      heading: "What the checks can and can't tell you",
      paragraphs: [
        "The viewer multiplies each quantity by its price, adds up the items, works out the VAT again and compares the results with the totals in the file. It also looks for missing basics and tests the check digits of the bank account.",
        "It isn't the official validator, which tests hundreds of rules. It also can't know who sent the file. If the bank account is new, call the supplier on a number you already have before you pay. The [IBAN validator](/tools/iban-validator) and the [EU VAT number validator](/tools/eu-vat-number-validator) go into more detail.",
      ],
    },
  ],
  useCases: [
    "Small companies that got their first XRechnung and have no program for it.",
    "Bookkeepers who want a readable PDF next to the XML in the archive.",
    "Developers who test the invoices their own software writes.",
    "Suppliers who want to see their e-invoice as the customer sees it.",
  ],
  faq: [
    {
      question: "How do I convert an XRechnung to PDF?",
      answer:
        "Open the XML file here and press Save as PDF. The page has every figure from the file. Keep the XML too, because the PDF is only a copy for reading.",
    },
    {
      question: "Is my invoice uploaded?",
      answer:
        "No. Your browser reads the file and draws the page. Nothing is sent to a server, and the file isn't stored. You can switch off your connection once the page has loaded.",
    },
    {
      question: "Why does it say my PDF isn't an e-invoice?",
      answer:
        "Because there is no invoice data inside. Most PDF invoices are only a picture of the page. If the sender promised ZUGFeRD or Factur-X, ask for the original file, since printing or scanning removes the data.",
    },
    {
      question: "How long do I have to keep an e-invoice?",
      answer:
        "In Germany, eight years, in the form you received it. So store the XML or the ZUGFeRD PDF itself, not only a printout. Other countries have their own periods.",
    },
    {
      question: "Do I have to accept e-invoices?",
      answer:
        "Companies in Germany do when the seller is in Germany too. The seller doesn't need to ask first. An ordinary mailbox is enough to receive them.",
    },
    {
      question: "Can I open the attachments safely?",
      answer:
        "The viewer never opens them. It only saves them, under a name that fits their type. Treat them like any email attachment and don't open files you didn't expect.",
    },
  ],
});
