import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the sales for the period, before GST unless your agreement says otherwise.",
    "Choose one rate, or slabs if the rate rises with sales.",
    "For slabs, set each limit and rate, and say how the slabs work.",
    "Add fixed pay if there is any.",
    "Tick TDS for an agent or broker to see what they will receive.",
  ],
  sections: [
    {
      heading: "Two kinds of slab, two very different answers",
      paragraphs: [
        "Most arguments over incentives start here. A plan says 2% up to ₹3 lakh, 3% up to ₹6 lakh and 5% above that. A salesperson sells ₹8 lakh. Is the 5% on everything, or only on the last ₹2 lakh?",
        "If each slab's rate covers only the sales in that slab, the commission is ₹25,000. If the top slab reached sets the rate for all sales, it is ₹40,000. Write down which one you mean, with an example, before the first month ends.",
      ],
      formula: ["Commission in a slab = sales in that slab × its rate ÷ 100"],
      table: {
        caption: "₹8,00,000 of sales under each method",
        head: [
          "Sales",
          "Rate",
          "Each slab on its own",
          "Top slab on everything",
        ],
        rows: [
          ["First ₹3,00,000", "2%", "₹6,000", "–"],
          ["Next ₹3,00,000", "3%", "₹9,000", "–"],
          ["Last ₹2,00,000", "5%", "₹10,000", "–"],
          ["Total", "", "₹25,000", "₹40,000"],
        ],
      },
    },
    {
      heading: "The jump problem",
      paragraphs: [
        "When the top slab sets the rate for everything, one rupee of sales can be worth thousands. At exactly ₹6,00,000 the plan above pays ₹18,000. One rupee more and it pays ₹30,000. People will push a sale into this month, or hold one back for the next, to land on the right side of the line.",
        "Paying each slab on its own part avoids that, because the next rupee only earns a slightly better rate. It also makes your cost easier to predict.",
      ],
    },
    {
      heading: "Pay commission on what you keep",
      paragraphs: [
        "Sales before GST is the usual base, since the tax isn't yours. Decide what happens with returned goods, discounts and unpaid bills. Many businesses pay only when the customer has paid, which gives the salesperson a reason to help collect.",
        "Check the plan against your margin as well. On a product with a 20% margin, a 5% commission takes a quarter of the profit.",
      ],
    },
    {
      heading: "TDS and GST on commission",
      paragraphs: [
        "When a business pays commission or brokerage to an agent, it deducts 2% TDS once the total passes ₹20,000 in a tax year. If the agent gives no PAN, the rate is 20%. Insurance commission has separate rules. An employee's incentive is part of salary, so it goes through payroll and not through this deduction.",
        "A registered agent also adds 18% GST to the commission bill in most cases. TDS is worked out on the amount before GST when the bill shows the tax separately. For other kinds of payment, see the [TDS calculator](/tools/tds-calculator).",
      ],
    },
  ],
  useCases: [
    "Owners working out monthly incentives for a sales team.",
    "Salespeople checking a payout against their plan.",
    "Property and insurance brokers estimating income on a deal.",
    "Distributors comparing two incentive plans before announcing one.",
    "Accountants finding the TDS on an agent's bill.",
  ],
  faq: [
    {
      question: "How do I calculate 5% commission?",
      answer:
        "Multiply the sales by 5 and divide by 100. On sales of ₹2,50,000, that is ₹12,500.",
    },
    {
      question: "What is the difference between commission and incentive?",
      answer:
        "People use them loosely. Commission is usually a share of each sale. An incentive can be any reward for meeting a target, such as a fixed bonus. The sums here work for both when the reward is a percentage.",
    },
    {
      question: "Is commission calculated on the price with GST?",
      answer:
        "Usually not. Commission is mostly worked out on the value before GST, because the seller passes the tax on to the government. Your agreement decides, so check what it says.",
    },
    {
      question: "Is GST charged on commission?",
      answer:
        "Yes, if the agent is registered for GST. Most commission and brokerage services carry 18%. An agent below the registration limit doesn't charge it.",
    },
    {
      question: "Can commission be part of salary?",
      answer:
        "Yes. Put the monthly salary under Fixed pay. For an employee, show the incentive as a separate line on the salary slip and leave the TDS box here unticked.",
    },
    {
      question: "How are sales exactly at a slab limit treated?",
      answer:
        "They belong to the lower slab. With a limit of ₹3,00,000, sales of exactly ₹3,00,000 earn the first rate, and the next rupee starts the second.",
    },
  ],
});
