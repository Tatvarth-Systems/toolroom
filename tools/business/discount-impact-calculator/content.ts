import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your usual price and what one unit costs you, including packing and delivery.",
    "Say whether the price already has GST in it.",
    "Pick the offer: a percentage off, rupees off, or a deal such as Buy 2 Get 1 Free.",
    "Add the units you sell in a usual month to see the target in units.",
    "Decide whether the offer can really bring that many more sales.",
  ],
  sections: [
    {
      heading: "A 10% discount costs far more than 10%",
      paragraphs: [
        "The discount comes out of your profit, not out of your cost. Take an item you sell at ₹1,000 and buy at ₹600. You make ₹400. Give 10% off and the price drops to ₹900, but the item still costs ₹600, so you make ₹300. Your price fell by a tenth and your profit by a quarter.",
        "To earn the same money as before, you have to sell a third more. If you sell 120 in a usual month, you need 160 during the offer. Sell 140 and you have worked harder for less.",
      ],
      formula: [
        "Extra sales needed % = (Usual profit per unit ÷ Profit per unit on offer − 1) × 100",
      ],
    },
    {
      heading: "The thinner the margin, the steeper the climb",
      paragraphs: [
        "Find your margin on the left and read across. If you don't know it, work it out with the [margin calculator](/tools/margin-calculator).",
      ],
      table: {
        caption: "Extra sales needed to earn the same profit",
        head: ["Your margin", "5% off", "10% off", "15% off", "20% off"],
        rows: [
          ["20%", "33%", "100%", "300%", "Not possible"],
          ["30%", "20%", "50%", "100%", "200%"],
          ["40%", "14%", "33%", "60%", "100%"],
          ["50%", "11%", "25%", "43%", "67%"],
        ],
      },
    },
    {
      heading: "What Buy 1 Get 1 and Buy 2 Get 1 really give away",
      paragraphs: [
        "Free units are a discount in disguise. Buy 1 Get 1 is 50% off each unit. Buy 2 Get 1 is 33.33% off, and Buy 3 Get 1 is 25% off. On a 30% margin, Buy 2 Get 1 loses money on every set you sell.",
        "These offers do have one advantage over a plain discount. Each customer takes more units, so your delivery and payment charges are spread over more goods. If that matters for you, lower the cost per unit to match.",
      ],
    },
    {
      heading: "When a discount is worth it anyway",
      paragraphs: [
        "Earning the same profit isn't always the aim. Selling last season's stock at cost beats storing it for a year. A first-order discount can pay for itself if the customer comes back, and the [LTV and CAC calculator](/tools/ltv-cac-calculator) helps you judge that.",
        "Be careful with an offer that your regular customers would have bought without. They pay less and you gain nothing. Offers for new customers, slow days or a minimum bill value protect you better than a flat discount for all.",
      ],
    },
  ],
  useCases: [
    "Shops planning a Diwali, Eid or end-of-season sale.",
    "Online sellers asked by a marketplace to join a sale event.",
    "Wholesalers deciding how much to take off a large order.",
    "Restaurants and salons pricing a weekday offer.",
    "Marketers who need a sales target for a campaign, not a guess.",
  ],
  faq: [
    {
      question: "How much discount can I give without a loss?",
      answer:
        "Less than your margin. If your margin is 30%, a 30% discount leaves nothing on each sale, and anything above that loses money. Remember to count rent and salaries too.",
    },
    {
      question: "Is a discount given before or after GST?",
      answer:
        "A discount shown on the bill comes off the price before GST, so the customer pays GST on the lower amount. If your price tag includes GST, the percentage off works out the same either way.",
    },
    {
      question: "Is it better to give 10% off or ₹100 off?",
      answer:
        "They cost you the same on a ₹1,000 item. Rupees off often looks bigger on costly goods, and a percentage looks bigger on cheap ones. Your profit depends only on the final price.",
    },
    {
      question: "What if I sell many products?",
      answer:
        "Use an average price and an average cost for the items in the offer. If margins differ a lot, check the thinnest one separately, since that is where the offer will hurt.",
    },
    {
      question: "Should I raise the price first and then discount it?",
      answer:
        "No. Showing a price you never charged to make an offer look bigger misleads the customer, and consumer law treats that as an unfair practice.",
    },
    {
      question: "Does the result include advertising costs?",
      answer:
        "No. Add the money you plan to spend on ads, divided by the units you expect to sell, to the cost per unit.",
    },
  ],
});
