import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the money in your business accounts today. Leave out any GST you have collected and still owe.",
    "Add what usually comes in and goes out each month.",
    "If collections are rising or falling, add the monthly change.",
    "Add one big payment you know is coming, and the month it falls in.",
    "Set how long you want the money to last, and see what you would have to cut.",
  ],
  sections: [
    {
      heading: "What runway tells you",
      paragraphs: [
        "Runway is the number of months before the bank balance reaches zero if things go on as they are. A business with ₹9,00,000 in the bank that collects ₹2,50,000 and spends ₹3,70,000 a month is short by ₹1,20,000 every month. It has seven and a half months.",
        "That shortfall is called net burn. Total spending is gross burn. Investors ask for both, but for an owner net burn decides how long you have.",
      ],
      formula: [
        "Net burn = money going out − money coming in",
        "Runway in months = cash ÷ net burn",
      ],
    },
    {
      heading: "Count money when it moves, not when you bill it",
      paragraphs: [
        "A profitable business can still run out of cash, because customers pay late and suppliers don't wait. Use what reached your account in the last three months, not your invoices. If one customer makes up a large part of it, try the sum without them.",
        "Keep money that isn't yours out of the balance. GST you have collected, TDS you have deducted and advances for work you haven't done will all leave again. And put your own drawings in the spending.",
      ],
    },
    {
      heading: "Big payments that catch people out",
      paragraphs: [
        "Monthly averages hide these. Put the largest one in the form and check the month-by-month table.",
      ],
      table: {
        caption: "Payments that don't come every month",
        head: ["Payment", "When it usually falls"],
        rows: [
          [
            "Advance income tax",
            "15 June, 15 September, 15 December and 15 March",
          ],
          ["Diwali or yearly bonus", "October or November"],
          ["Insurance renewals", "Once a year"],
          ["Festival or season stock", "One to three months before the season"],
          ["Repairs or a new machine", "When you can least afford it"],
        ],
      },
    },
    {
      heading: "What to do with the answer",
      paragraphs: [
        "With more than a year, you can plan and invest. Between six and twelve months, start on collections and costs now, since most changes take a few months to show. With less than three months, act this week: call every customer who owes you, put off what can wait, and speak to your bank before you miss a payment.",
        "Late payers are often the quickest source of cash. If you are a registered micro or small enterprise, you can claim [interest on delayed payments](/tools/msme-interest-calculator) from a business buyer, and a polite mention of that can speed things up.",
      ],
    },
  ],
  useCases: [
    "Startup founders planning when to raise money.",
    "Shop owners getting through a slow season.",
    "Freelancers deciding how long savings will cover a break.",
    "Agencies that lost a large client.",
    "Family businesses weighing up a loan or a new hire.",
  ],
  faq: [
    {
      question: "What is a good cash runway?",
      answer:
        "Many small businesses aim for three to six months of costs in reserve. Startups living on investor money usually want twelve to eighteen months, because raising the next round can take six months or more.",
    },
    {
      question: "What is the difference between gross burn and net burn?",
      answer:
        "Gross burn is everything you spend in a month. Net burn is what you spend beyond what you collect. Runway uses net burn.",
    },
    {
      question: "Should I count an unused overdraft as cash?",
      answer:
        "Work it out without the overdraft first. A bank can reduce or withdraw a limit, often when you need it most. Then add it to see the longest you could stretch.",
    },
    {
      question: "What if my income changes every month?",
      answer:
        "Use the average of the last three to six months, then try your worst month. Plan on something between the two.",
    },
    {
      question: "Do I include GST in income and expenses?",
      answer:
        "You can leave it out of both sides, which is simplest. If you pay a large GST bill every month or quarter, treat it as money going out and use collections with GST included.",
    },
    {
      question: "Why does the table show a month below zero?",
      answer:
        "That is the month your money runs out. The figure is how much you would be short by the end of it.",
    },
  ],
});
