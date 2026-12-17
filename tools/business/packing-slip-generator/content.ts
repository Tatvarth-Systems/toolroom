import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Start my packing slip, or open your GST invoice here and choose Make a packing slip.",
    "Choose a slip for the box, or a packing list for export.",
    "For each item, add the quantity, the box it is in and its net weight.",
    "Add the gross weight of everything packed, if you have weighed it.",
    "Print a copy for each box, or download the PDF and email it ahead.",
  ],
  sections: [
    {
      heading: "What a packing slip is for",
      paragraphs: [
        "It tells the person who opens the box what should be inside. They count the goods against it and spot a shortage on the spot, not a week later. It has no prices, so you can give it to a warehouse, a courier or someone receiving a gift without showing them what the buyer paid.",
      ],
      table: {
        caption: "Which paper goes with the goods",
        head: ["Paper", "Answers", "Shows prices"],
        rows: [
          ["Packing slip", "What is in this box?", "No"],
          ["Tax invoice", "What was sold, and how much GST?", "Yes"],
          ["Delivery challan", "Why are goods moving without a sale?", "Value"],
          ["E-way bill", "May this vehicle carry these goods?", "Value"],
        ],
      },
    },
    {
      heading: "Numbering the boxes",
      paragraphs: [
        "Write a number on every box, then use the same numbers here. Type 6 for one box, 1-5 for an item spread over five boxes, or 2, 4 for two that aren't next to each other. Several items can share a box. The tool counts each box once.",
        "In the example, cartons fill boxes 1 to 5, and labels and tape share box 6. That makes 6 boxes, though three items are listed.",
      ],
    },
    {
      heading: "Net weight and gross weight",
      paragraphs: [
        "Net weight is the goods alone. Gross weight is what the scale shows once they are packed, with boxes, padding and pallets. Transporters and airlines go by gross weight. In the example, the goods weigh 88.3 kg and the packed shipment 94 kg, so packing adds 5.7 kg.",
      ],
      formula: ["Gross weight = net weight + boxes, padding and pallets"],
    },
    {
      heading: "Packing list for export",
      paragraphs: [
        "An export shipment travels with a commercial invoice and a packing list, and the two must agree. Use the same description, quantity and units in both. Customs uses the list to find the one box it wants to open, so box numbers matter more here than in a domestic parcel.",
        "Choose Packing list, for export. The tool then reminds you about box numbers and both weights. If your buyer's bank or customs agent asks for box sizes or shipping marks, put them in Notes or in the item's second line.",
      ],
    },
    {
      heading: "A packing slip doesn't replace the invoice",
      paragraphs: [
        "Goods you have sold still need a [GST invoice](/tools/gst-invoice-generator), and goods that aren't being sold need a [delivery challan](/tools/delivery-challan-generator). Put the slip inside the box and keep the invoice with the driver, where an officer can check it without opening anything.",
      ],
    },
  ],
  useCases: [
    "Online sellers putting a slip without prices in every parcel.",
    "Factories sending one order in many numbered boxes.",
    "First-time exporters who need a packing list beside the invoice.",
    "Wholesalers whose customers count stock at the gate.",
    "Gift shops posting a present straight to the person receiving it.",
  ],
  faq: [
    {
      question: "Is a packing slip the same as a packing list?",
      answer:
        "Nearly. Packing slip usually means the sheet inside a domestic parcel. Packing list usually means the export paper, which has box numbers and weights. The same form here makes both.",
    },
    {
      question: "Is a packing slip required under GST?",
      answer:
        "No. GST asks for a tax invoice, bill of supply or delivery challan. A packing slip is for the people who pack and receive the goods. Your buyer may still insist on one.",
    },
    {
      question: "Can I make it from an invoice I already have here?",
      answer:
        "Yes. On the GST invoice page, press Make a packing slip. Customer, items, HSN codes and quantities come across, and the prices stay behind. You only add boxes and weights.",
    },
    {
      question: "Why is there no total quantity on my slip?",
      answer:
        "The total appears when every item has the same unit. Adding 500 pieces to 3 rolls would give a number that means nothing, so it is left out.",
    },
    {
      question: "Should I put HSN codes on it?",
      answer:
        "They are optional. They help on an export packing list, where customs compares it with the invoice. For a parcel to a customer you can leave them blank.",
    },
    {
      question: "Who signs the packing slip?",
      answer:
        "The person who packed the goods can sign as the sender. There is also a line for whoever checks and receives them. A signed copy helps if somebody later says a box was short.",
    },
  ],
});
