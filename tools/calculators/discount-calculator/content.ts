import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the original price.",
    "Add each offer in the order the shop applies it, as a percentage or a fixed amount.",
    "If an offer says “up to”, enter that limit beside it.",
    "Read what you pay and the real discount across all offers.",
    "To check a sale tag instead, switch to Find % off and enter both prices.",
  ],
  sections: [
    {
      heading: "Why 50% + 20% isn't 70% off",
      paragraphs: [
        "The second discount applies to the price that is left, not to the original. On ₹2,000, 50% off brings it to ₹1,000. Another 20% off takes away ₹200, not ₹400, so you pay ₹800. That is 60% off in all.",
        "The order of two percentages makes no difference: 20% first and 50% second also ends at ₹800.",
      ],
      formula: ["Price = Original × (1 − first %) × (1 − second %)"],
      table: {
        caption: "Two discounts together",
        head: ["Offer", "Real discount", "You pay on ₹2,000"],
        rows: [
          ["50% + 20%", "60%", "₹800"],
          ["30% + 10%", "37%", "₹1,260"],
          ["60% + 10%", "64%", "₹720"],
        ],
      },
    },
    {
      heading: "When the order does matter",
      paragraphs: [
        "Mix a percentage with a fixed amount and the order changes the price. Take 10% off and ₹200 off on a ₹2,000 item. With the percentage first you pay ₹1,600. With the ₹200 first you pay ₹1,620, because the 10% now works on a smaller price. If a shop lets you choose, use the percentage first.",
      ],
    },
    {
      heading: "Watch the words “up to”",
      paragraphs: [
        "Many coupons and card offers have a limit. 10% off up to ₹150 is a full 10% only on orders of ₹1,500 or less. Above that you get ₹150, however much you spend. On a ₹2,999 item with 40% off, that coupon takes the price from ₹1,799.40 to ₹1,649.40. The coupon alone was worth 8.3%, not 10%.",
        "If two items are over the limit together, it may pay to place two orders, as long as the coupon can be used twice and delivery is free.",
      ],
    },
    {
      heading: "Is the original price real?",
      paragraphs: [
        "A big percentage off an inflated price is no bargain. Compare the final price with other shops, not with the crossed-out one. In India the MRP already includes tax, and no shop can charge more than that, so many items sell below MRP every day. In the United States sales tax is added at the till, so enter it to see the full amount.",
      ],
    },
  ],
  useCases: [
    "Working out a sale price while you shop.",
    "Checking if a coupon or a bank offer saves more.",
    "Finding the true discount behind a double offer.",
    "Pricing a sale for your own shop.",
  ],
  faq: [
    {
      question: "How do I calculate a discount?",
      answer:
        "Multiply the price by the percentage and divide by 100 to get the saving, then take it off. 40% off ₹2,999 saves ₹1,199.60, so you pay ₹1,799.40.",
    },
    {
      question: "What is 50% off plus an extra 20% off?",
      answer: "60% off. The extra 20% applies to the half that is left.",
    },
    {
      question: "How do I find the discount percentage from two prices?",
      answer:
        "Take the sale price from the original, divide by the original and multiply by 100. From ₹2,999 to ₹1,799 is 40.01% off.",
    },
    {
      question: "What does buy one get one free work out to?",
      answer:
        "50% off each, if you wanted two. If you need only one, it is no discount at all.",
    },
    {
      question: "Which offer should I use first?",
      answer:
        "Shops usually set the order. If you can choose, use the percentage offer before the fixed amount.",
    },
  ],
});
