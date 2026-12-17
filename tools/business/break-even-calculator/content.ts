import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Add up the costs you pay every month even with no sales, such as rent, salaries, internet and loan EMIs, and enter the total.",
    "Enter your average selling price for one unit, without GST.",
    "Enter what one sale costs you: stock or ingredients, packing, delivery and payment charges.",
    "Add the monthly profit you want, and how many days a month you are open.",
    "Read your monthly and daily targets, then drag the slider under the chart to test other sales levels.",
  ],
  sections: [
    {
      heading: "What the break-even point tells you",
      paragraphs: [
        "The break-even point is the number of sales at which you have covered every cost and made neither a profit nor a loss. Sell one less and you are paying to stay open. Sell one more and you start to earn.",
        "The idea behind it is contribution: what one sale leaves after paying for itself. Each sale puts its contribution towards the month's fixed costs, and once those are covered the same amount becomes profit.",
      ],
      formula: [
        "Contribution = Selling price − Variable cost per unit",
        "Break-even units = Fixed costs ÷ Contribution",
      ],
    },
    {
      heading: "A worked example: a small café",
      paragraphs: [
        "A café pays ₹90,000 a month in rent, wages and electricity. An average order is ₹120 before GST, and the coffee, milk, food and cup cost ₹45. Each order therefore contributes ₹75.",
        "₹90,000 ÷ ₹75 is 1,200 orders a month. Open 26 days a month, that is about 47 orders a day. If the owner also wants to take home ₹30,000, the target becomes ₹1,20,000 ÷ ₹75, or 1,600 orders. A daily number is far easier to act on than a monthly one, because you know by closing time whether you reached it.",
      ],
    },
    {
      heading: "Three ways to lower your break-even",
      paragraphs: [
        "You can raise the price, cut the cost of each sale, or cut fixed costs. They are not equally powerful. This is what happens to the same café when each one improves.",
        "A price cut works in reverse. A 10% discount drops the average order to ₹108, and the café then needs 1,429 orders, 229 more, just to stand still. Check this before you announce an offer.",
      ],
      table: {
        caption: "The café's monthly break-even after one change",
        head: ["Change", "Contribution per order", "Orders to break even"],
        rows: [
          ["No change", "₹75", "1,200"],
          ["Average order up ₹10", "₹85", "1,059"],
          ["Cost per order down ₹10", "₹85", "1,059"],
          ["Fixed costs down ₹10,000", "₹75", "1,067"],
          ["10% discount on every order", "₹63", "1,429"],
        ],
      },
    },
    {
      heading: "Fixed or variable? Where costs usually go",
      paragraphs: [
        "Ask whether you would still pay it in a month with no customers. If yes, it is fixed. If it rises with each sale, it is variable. Some costs are a mixture: a salesperson's salary is fixed and their commission is variable, so split them.",
        "Two costs are often forgotten. One is your own pay, which belongs in fixed costs if you need it to live. The other is payment gateway, marketplace or delivery charges, which belong with the cost of each sale.",
      ],
      table: {
        caption: "Common costs for a small business",
        head: ["Fixed each month", "Variable with each sale"],
        rows: [
          ["Shop or office rent", "Stock, ingredients or raw material"],
          ["Salaries and your own pay", "Packing and delivery"],
          ["Internet, phone, software", "Payment gateway and marketplace fees"],
          ["Loan EMIs and insurance", "Sales commission"],
        ],
      },
    },
    {
      heading: "Selling more than one product",
      paragraphs: [
        "Use averages. Divide a normal month's sales by the number of orders to get an average price, and do the same for the cost of those orders. The answer holds as long as the mix of products stays roughly the same. If one product is very different from the rest, work it out on its own. The [margin calculator](/tools/margin-calculator) helps you find the true profit on each one first.",
      ],
    },
  ],
  useCases: [
    "Anyone about to sign a shop lease and wondering if the rent is affordable.",
    "Café and restaurant owners setting a daily order target.",
    "Founders testing whether a price works before launch.",
    "Shopkeepers checking what a festival discount really costs.",
    "Coaches and trainers finding the smallest batch worth running.",
    "Commerce students checking break-even problems step by step.",
  ],
  faq: [
    {
      question: "Should the selling price include GST?",
      answer:
        "No. GST is collected for the government and isn't your income, so enter the price before GST. A ₹590 price with 18% GST should go in as ₹500.",
    },
    {
      question: "Why does it say I can never break even?",
      answer:
        "Your cost per unit is the same as or higher than your price, so every sale leaves nothing towards fixed costs, or makes the loss bigger. More sales won't help. You need a higher price or a lower cost per unit.",
    },
    {
      question: "Can I use this for a service business?",
      answer:
        "Yes. Treat one hour, one project or one client as the unit. The variable cost is whatever that work costs you directly, such as travel or a subcontractor. It may be zero.",
    },
    {
      question: "How do I work out break-even in rupees instead of units?",
      answer:
        "Divide fixed costs by the contribution margin. With ₹90,000 of fixed costs and a 62.5% contribution margin, break-even sales are ₹1,44,000. The calculator shows this figure next to the units.",
    },
    {
      question: "Does break-even mean I have cash in the bank?",
      answer:
        "Not necessarily. Break-even compares sales with costs, not money received with money paid. If customers pay after 45 days, you can be above break-even and still run short of cash.",
    },
    {
      question: "How often should I work it out again?",
      answer:
        "Whenever rent, salaries, supplier rates or your prices change, and before any long discount. A break-even figure from last year can be badly out of date.",
    },
  ],
});
