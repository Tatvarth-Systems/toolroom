import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick what you already know: cost and price, cost and target margin, cost and markup, or price and target margin.",
    "Enter the figures for one unit. Use your cost before GST if you claim input tax credit.",
    "Choose the GST rate, and tick the box if your selling price or MRP already includes GST.",
    "Read your margin, markup and profit, and check the steps underneath.",
    "Add a quantity to see the profit on a whole order or a month of sales.",
  ],
  sections: [
    {
      heading: "Margin and markup are not the same number",
      paragraphs: [
        "Both describe the same profit, but they compare it with different things. Margin is profit as a share of the selling price. Markup is profit as a share of what you paid. Because the selling price is larger than the cost, the margin is always the smaller percentage.",
        "Say you buy a shirt for ₹350 and sell it for ₹500. You make ₹150. Divide that by the ₹500 price and you have a 30% margin. Divide it by the ₹350 cost and you have a 42.86% markup.",
      ],
      formula: [
        "Margin % = (Selling price − Cost) ÷ Selling price × 100",
        "Markup % = (Selling price − Cost) ÷ Cost × 100",
      ],
    },
    {
      heading: "The mistake that quietly eats your profit",
      paragraphs: [
        "A shopkeeper wants a 30% margin, so they add 30% to the ₹350 cost and price the shirt at ₹455. That is a 30% markup. The real margin is only 23.08%, and every shirt earns ₹45 less than planned.",
        "To hit a target margin, divide the cost by one minus the margin instead of adding a percentage to it. For a 30% margin that is ₹350 ÷ 0.70 = ₹500. Use this table when you need a quick conversion.",
      ],
      formula: ["Selling price = Cost ÷ (1 − Margin % ÷ 100)"],
      table: {
        caption: "Markup needed to reach a target margin",
        head: ["Margin you want", "Markup to add", "Price on a ₹100 cost"],
        rows: [
          ["10%", "11.11%", "₹111.11"],
          ["15%", "17.65%", "₹117.65"],
          ["20%", "25%", "₹125"],
          ["25%", "33.33%", "₹133.33"],
          ["30%", "42.86%", "₹142.86"],
          ["40%", "66.67%", "₹166.67"],
          ["50%", "100%", "₹200"],
        ],
      },
    },
    {
      heading: "Why GST has to come out first",
      paragraphs: [
        "If your price tag says ₹590 including 18% GST, you do not earn ₹590. You earn ₹500 and pass ₹90 on to the government. The [GST calculator](/tools/gst-calculator) does this step for any price. On a ₹350 cost your margin is 30%. Work it out on the full ₹590 and you get 40.68%, which is wrong by more than ten points.",
        "The same applies to cost. If you are registered and claim input tax credit, the GST you paid on stock comes back to you, so use the cost before GST. If you cannot claim the credit, for example under the composition scheme, the GST is a real cost and belongs in the figure.",
      ],
    },
    {
      heading: "Gross margin, net margin and what this shows",
      paragraphs: [
        "This calculator gives gross margin per unit: price less the direct cost of the item. It does not include rent, salaries, packing, payment charges or returns. A product can have a healthy gross margin and still lose money once those are paid.",
        "To see how many units it takes to cover those monthly costs, put the same price and cost into the [break-even calculator](/tools/break-even-calculator).",
      ],
    },
  ],
  useCases: [
    "Shop owners setting a price tag from a supplier's rate.",
    "Wholesalers checking what is left after a dealer discount.",
    "Online sellers working back from an MRP that includes GST.",
    "Manufacturers finding the highest material cost a fixed price can bear.",
    "Freelancers pricing a job that includes bought-in work.",
    "Accountants checking the margins behind a client's price list.",
  ],
  faq: [
    {
      question: "How do I calculate a 20% profit margin?",
      answer:
        "Divide the cost by 0.80. If an item costs ₹400, the price is ₹500, and the ₹100 profit is 20% of ₹500. Adding 20% to the cost gives ₹480, which is only a 16.67% margin.",
    },
    {
      question: "Can margin be more than 100%?",
      answer:
        "No. Margin is a share of the selling price, and profit can't be larger than the price unless the item cost less than nothing. Markup has no such limit: buying at ₹100 and selling at ₹300 is a 200% markup and a 66.67% margin.",
    },
    {
      question: "Should I enter the cost with or without GST?",
      answer:
        "Without GST if you are registered and claim input tax credit on the purchase. With GST if you can't claim it, because then the tax is money you don't get back.",
    },
    {
      question: "What does a negative margin mean?",
      answer:
        "You are selling below cost. A margin of −25% means you lose ₹25 for every ₹100 of sales. It can be deliberate for clearing old stock, but it should never be a surprise.",
    },
    {
      question: "Is MRP the same as the selling price?",
      answer:
        "Not always. MRP is the most a customer can be charged and includes all taxes. If you sell below MRP, enter the price you actually charge and tick the box that says it includes GST.",
    },
    {
      question: "Are my prices and costs sent anywhere?",
      answer:
        "No. The sums are done in your browser, and nothing you type is uploaded or saved. Reloading the page brings back the example figures.",
    },
  ],
});
