import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the price the customer pays and the GST rate on your product.",
    "Add the product cost and packing for one order.",
    "Copy the commission, fixed fee and shipping from your seller panel or the marketplace's rate card.",
    "Put in how many orders come back and what a return costs you.",
    "Read the profit per order, the lowest safe price and what reaches your bank.",
  ],
  sections: [
    {
      heading: "Returns are where the profit goes",
      paragraphs: [
        "On a delivered order you pay shipping once. On a returned order you pay it twice, refund the customer and may get back goods you can't sell. Those costs fall on the orders that stayed. That is why this tool averages over every order you send, not only the good ones.",
        "The example sells a ₹1,050 item that costs ₹450. With no returns it makes ₹197 an order. At a 15% return rate it makes ₹114, and at 30% only ₹31.",
      ],
      table: {
        caption: "The example product at different return rates",
        head: [
          "Orders that come back",
          "Profit per order",
          "Lowest price without a loss",
        ],
        rows: [
          ["0%", "₹197", "₹799"],
          ["10%", "₹141", "₹849"],
          ["15%", "₹114", "₹879"],
          ["20%", "₹86", "₹912"],
          ["30%", "₹31", "₹993"],
        ],
      },
    },
    {
      heading: "What is counted, and how",
      paragraphs: [
        "GST comes off the price first, because it was never yours. From the rest the tool takes the product, packing, fees, shipping, ads and returns. On a returned order it assumes that the commission is given back, while the fixed fee, forward shipping, packing and ad cost are gone. Marketplaces have their own rules on this, so check yours and adjust the figures if they differ.",
        "Fees aren't filled in for you. They change with category, price band, weight and distance, and marketplaces revise them often. A figure copied from today's rate card is better than one that was right last year.",
      ],
      formula: [
        "Profit per order = Sales kept after returns − product − packing − fees − shipping − ads − cost of returns",
      ],
    },
    {
      heading: "Why your bank payout looks different",
      paragraphs: [
        "The marketplace takes its fees, adds 18% GST on them and holds back two taxes in your name. One is GST collected at source, 0.5% of the price before GST. The other is income tax deducted at source, 0.1%. An individual seller with up to ₹5 lakh of sales a year who has given a PAN is spared the second.",
        "None of these taxes is a lasting cost if you are registered and file returns. GST on fees can be set off as input credit, the 0.5% lands in your GST cash ledger and the 0.1% counts towards your income tax. Untick I claim back the GST I pay if that isn't your case.",
      ],
    },
    {
      heading: "Ways to raise the profit on each order",
      paragraphs: [
        "Start with returns. Clear size charts, honest photos and a call or message before shipping cash-on-delivery orders cost little. Next look at shipping: couriers charge by size as well as weight, so a smaller box can drop you into a cheaper slab.",
        "Then look at order size. The fixed fee, shipping and ad cost are nearly the same for one unit or two, so a pack of two often makes more than twice the profit. Use the [ad metrics calculator](/tools/ad-metrics-calculator) to see whether the ads pay for themselves.",
      ],
    },
  ],
  useCases: [
    "Marketplace sellers checking if a product is worth listing.",
    "Brands comparing their own website with a marketplace.",
    "Sellers deciding on a price before a sale event.",
    "Cash-on-delivery sellers working out what refused parcels cost.",
    "Resellers and home businesses pricing a first product.",
  ],
  faq: [
    {
      question: "Which marketplaces does this work for?",
      answer:
        "Any of them, and your own website too. You type in the fees, so it doesn't depend on one company's rate card. ToolRoom isn't connected with any marketplace.",
    },
    {
      question: "What is RTO and how do I enter it?",
      answer:
        "RTO means return to origin: the parcel came back undelivered, often because the buyer refused a cash-on-delivery order. Add those to customer returns under Orders that come back, and put the courier's return charge under Return shipping.",
    },
    {
      question: "How do I work out ads per order?",
      answer:
        "Divide what you spent on ads in a month by all the orders you got that month, not only the ones that came from ads. That gives a fair average for your costs.",
    },
    {
      question: "Do I need GST registration to sell online?",
      answer:
        "For goods, small sellers below the turnover limit can sell through a marketplace without registering if they sell only within their own state and get an enrolment number from the GST portal. Selling to other states through a marketplace generally needs registration.",
    },
    {
      question: "Why is my profit lower than the payout?",
      answer:
        "The payout still holds money that isn't yours. You owe GST on the sale out of it, and it has to cover the product, packing, ads and returns.",
    },
    {
      question: "What is a good profit margin for an online seller?",
      answer:
        "It varies too much by category for one figure to help. A safer test is whether you still make a profit if returns go up by five points and ad costs by a fifth. Try both in the form.",
    },
  ],
});
