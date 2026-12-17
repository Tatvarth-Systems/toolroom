import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Start my order and fill in your business. You are the buyer here.",
    "Add the supplier. Their state decides between IGST and CGST with SGST.",
    "List each item with quantity, unit and the agreed price.",
    "Set the date you need it by, and a delivery address if it goes somewhere else.",
    "Write your terms, download the PDF and send it. Ask the supplier to sign and return a copy.",
  ],
  sections: [
    {
      heading: "Why bother with a purchase order?",
      paragraphs: [
        "A phone call is quicker until something goes wrong. With a purchase order, the supplier knows the exact grade, size and quantity, and you have something to check the delivery against. It also stops two people in your office from ordering the same thing.",
        "Once the supplier accepts it, the order records what both of you agreed. The PDF has a place for them to sign.",
      ],
    },
    {
      heading: "What to write on it",
      paragraphs: [
        "Be specific where mistakes cost money: the grade or brand, size, colour, unit and tolerance. “Kraft paper, 120 gsm, 42 inch, natural shade, 850 kg” leaves no room for a wrong delivery. “Brown paper, 850” does.",
        "Then set the terms: when you will pay, who pays for freight and unloading, what happens if the goods come late or damaged, and that the order number must be on the invoice and challan.",
      ],
    },
    {
      heading: "GST on a purchase order",
      paragraphs: [
        "An order isn't a tax document, so no rule says how it must look. Showing the GST still helps. You see the full cash you need, and any difference in the supplier's rate or HSN code comes up before the invoice does.",
        "The direction is the reverse of a sales invoice. The supplier charges the tax, so the tool compares their state with yours. The example is a Pune firm buying paper from Ahmedabad, so it shows IGST of 18% on ₹62,500, which is ₹11,250, and an order total of ₹73,750.",
      ],
    },
    {
      heading: "Check three papers before you pay",
      paragraphs: [
        "Match these three before releasing money. It takes a few minutes and catches most billing errors.",
      ],
      table: {
        caption: "The three-way check",
        head: ["Paper", "Who makes it", "What to compare"],
        rows: [
          ["Purchase order", "You", "Item, quantity and price agreed"],
          [
            "Delivery challan or goods received note",
            "Supplier or your store",
            "Quantity and condition that arrived",
          ],
          [
            "Tax invoice",
            "Supplier",
            "Price, GST rate, your GSTIN and the order number",
          ],
        ],
      },
    },
    {
      heading: "Payment terms and the 45-day limit",
      paragraphs: [
        "If your supplier is a registered micro or small enterprise, you can't agree to pay later than 45 days after accepting the goods, even if the order says 90. Without written terms the limit is 15 days. Go over it and you owe interest compounded every month at three times the RBI's bank rate.",
        "You can see what a delay costs with the [MSME interest calculator](/tools/msme-interest-calculator). Before the first order, check the new supplier's number with the [GSTIN validator](/tools/gstin-validator).",
      ],
    },
  ],
  useCases: [
    "Small factories ordering raw material with exact specifications.",
    "Shops placing a seasonal stock order with a distributor.",
    "Offices buying furniture, computers or printing.",
    "Contractors ordering material straight to a site.",
    "Schools and trusts that need an approved order on file before paying.",
  ],
  faq: [
    {
      question: "Is a purchase order legally binding?",
      answer:
        "Generally yes, once the supplier accepts it, by signing it, replying to confirm or starting to deliver. Until then it is an offer that you can withdraw. For large orders, have the terms checked by a lawyer.",
    },
    {
      question: "Who makes the purchase order, buyer or seller?",
      answer:
        "The buyer. The seller answers with the goods and a tax invoice. If a seller wants to state prices first, that is a quotation.",
    },
    {
      question:
        "What is the difference between a purchase order and an invoice?",
      answer:
        "A purchase order comes from the buyer before delivery and says what is wanted. An invoice comes from the seller and asks for payment.",
    },
    {
      question: "Can I change an order after sending it?",
      answer:
        "Yes, if the supplier agrees. Send a fresh copy marked as revised, such as PO/26-27/014-R1, so nobody works from the old one.",
    },
    {
      question: "How do I order from a supplier outside India?",
      answer:
        "Choose Order without GST and pick the currency. You pay IGST and any customs duty when the goods are imported, not to the supplier.",
    },
    {
      question: "Should I leave prices off an order?",
      answer:
        "It is better not to. If the price isn't settled, ask for a quotation first and put its number on the order.",
    },
  ],
});
