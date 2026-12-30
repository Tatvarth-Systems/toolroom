import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Add GST if your amount is before tax, or Remove GST if the price already includes it.",
    "Type the amount and pick the GST rate. Choose Another rate if yours isn't listed.",
    "Say where the buyer is. Same state gives CGST and SGST, another state gives IGST.",
    "Read the split, check the working, and copy the figures onto your bill.",
  ],
  sections: [
    {
      heading: "Adding GST to a price",
      paragraphs: [
        "When you quote a price before tax, GST goes on top. A ₹25,000 job at 18% carries ₹4,500 of GST, so the customer pays ₹29,500. If the customer is in your state, that ₹4,500 is written on the bill as ₹2,250 CGST and ₹2,250 SGST.",
      ],
      formula: ["GST = Amount × Rate ÷ 100", "Price with GST = Amount + GST"],
    },
    {
      heading: "Taking GST out of a price that includes it",
      paragraphs: [
        "This is where most mistakes happen. If a bill says ₹2,360 including 18% GST, taking 18% off ₹2,360 gives ₹424.80 of tax. That is wrong. The 18% was charged on the smaller, pre-tax amount, so you have to divide instead: ₹2,360 ÷ 1.18 = ₹2,000, and the GST is ₹360.",
        "The table gives the number to divide by for each rate. The last column is a quick check: it is the GST hiding inside every ₹100 of an inclusive price.",
      ],
      formula: [
        "Amount before GST = Price ÷ (1 + Rate ÷ 100)",
        "GST = Price − Amount before GST",
      ],
      table: {
        caption: "Removing GST from an inclusive price",
        head: ["GST rate", "Divide the price by", "GST inside ₹100"],
        rows: [
          ["3%", "1.03", "₹2.91"],
          ["5%", "1.05", "₹4.76"],
          ["18%", "1.18", "₹15.25"],
          ["40%", "1.40", "₹28.57"],
        ],
      },
    },
    {
      heading: "CGST and SGST, or IGST?",
      paragraphs: [
        "It depends on two places: where you are registered and the place of supply, which for most goods is where they are delivered. If both are in the same state, the tax is split equally between the centre (CGST) and the state (SGST). If they are in different states, the full rate is charged once as IGST. The customer pays the same total either way.",
        "Chandigarh, Ladakh, Lakshadweep, Andaman and Nicobar Islands, and Dadra and Nagar Haveli and Daman and Diu charge UTGST in place of SGST, at the same rate. Delhi, Puducherry, and Jammu and Kashmir use SGST like a state. Supplies to an SEZ are treated as inter-state even when the SEZ is down the road.",
        "Not sure which state a customer is registered in? The first two digits of their GSTIN tell you, and the [GSTIN validator](/tools/gstin-validator) reads them for you.",
      ],
    },
    {
      heading: "Which GST rate applies now",
      paragraphs: [
        "Since 22 September 2025 most goods and services fall under 5% or 18%, with 40% for things like luxury cars, aerated drinks and tobacco. Gold and silver stay at 3%, rough diamonds at 0.25% and cut diamonds at 1.5%. Many basics, including fresh food and individual health and life insurance, carry no GST.",
        "The old 12% and 28% slabs are in the list for bills dated before the change, and for credit notes against them. A few building materials, such as fly ash bricks, were kept at 12%. The exact rate depends on the HSN or SAC code, so check the code on your supplier's invoice if you are unsure.",
      ],
    },
    {
      heading: "Paise and rounding",
      paragraphs: [
        "CGST and SGST are each rounded to the nearest paisa here, so the two halves always match, as they should on an invoice. Many businesses then round the bill total to the nearest rupee and show the difference as a separate round-off line. The [GST invoice generator](/tools/gst-invoice-generator) does both for you.",
      ],
    },
  ],
  useCases: [
    "Shopkeepers finding the taxable value behind an MRP.",
    "Freelancers adding 18% to a quote before sending it.",
    "Accountants splitting an inclusive expense bill for input tax credit.",
    "Buyers checking that a supplier's GST adds up.",
    "Traders selling to another state for the first time.",
    "Anyone matching an old 12% or 28% invoice to a credit note.",
  ],
  faq: [
    {
      question: "How do I remove 18% GST from a total?",
      answer:
        "Divide the total by 1.18. For ₹1,180 that gives ₹1,000 before GST and ₹180 of tax. Don't take 18% off the total, because that gives ₹212.40, which is too much.",
    },
    {
      question: "Is GST calculated before or after a discount?",
      answer:
        "After, if the discount is agreed at or before the sale and shown on the invoice. Take the discount off first, then work out GST on what is left.",
    },
    {
      question: "Why does my bill show 9% twice?",
      answer:
        "That is 18% GST on a sale within one state: 9% CGST for the centre and 9% SGST for the state. On a sale to another state you would see a single 18% IGST line.",
    },
    {
      question: "Is GST charged on delivery and packing charges?",
      answer:
        "Usually yes. When the seller charges for packing or delivery along with the goods, it becomes part of the value of the sale and takes the same GST rate as the goods.",
    },
    {
      question: "Are the 12% and 28% GST rates still used?",
      answer:
        "28% ended in stages, with tobacco products the last to move on 1 February 2026. 12% is gone for nearly everything, apart from a few items such as fly ash bricks. Both are still needed for older invoices.",
    },
    {
      question: "Can I use this if I am under the composition scheme?",
      answer:
        "Only for checking your purchase bills. Composition dealers can't charge GST on their own sales or show it on a bill. They pay a small percentage of turnover themselves.",
    },
  ],
});
