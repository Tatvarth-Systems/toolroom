import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the starting amount, the yearly interest rate and the time.",
    "Choose how often interest is added. Pick Never for simple interest.",
    "If you will add money every month, enter that too.",
    "Read the balance and the interest, then follow the growth in the yearly table.",
  ],
  sections: [
    {
      heading: "Simple and compound interest",
      paragraphs: [
        "Simple interest is worked out on the starting amount every time. ₹1,00,000 at 8% earns ₹8,000 each year, so after 10 years you have ₹1,80,000.",
        "Compound interest is worked out on the balance, which includes the interest already added. The same ₹1,00,000 grows to ₹2,15,892. The extra ₹35,892 is interest earned on interest.",
      ],
      formula: [
        "Simple: A = P × (1 + r × t)",
        "Compound: A = P × (1 + r ÷ n)^(n × t)",
        "P = amount, r = yearly rate, n = times added a year, t = years",
      ],
    },
    {
      heading: "Time does most of the work",
      paragraphs: [
        "The gap between the two starts small and then runs away. After 20 years at 8% you have ₹2,60,000 with simple interest and ₹4,66,096 with compound. After 30 years it is ₹3,40,000 against ₹10,06,266. That is why starting early matters more than finding a slightly better rate. Someone who puts money away at 25 and never adds to it can end up ahead of someone who saves twice as much from 40.",
      ],
    },
    {
      heading: "How often interest is added",
      paragraphs: [
        "More frequent compounding gives a little more, but the gain fades quickly. Going from yearly to monthly adds about ₹6,072 over 10 years here. Going from monthly to daily adds only ₹571.",
      ],
      table: {
        caption: "₹1,00,000 at 8% for 10 years",
        head: ["Interest added", "Balance"],
        rows: [
          ["Never (simple)", "₹1,80,000"],
          ["Yearly", "₹2,15,892"],
          ["Half-yearly", "₹2,19,112"],
          ["Quarterly", "₹2,20,804"],
          ["Monthly", "₹2,21,964"],
          ["Daily", "₹2,22,535"],
        ],
      },
    },
    {
      heading: "Comparing two rates fairly",
      paragraphs: [
        "8% compounded monthly beats 8.2% paid once a year, though it looks lower. The effective yearly rate settles it, because it shows what each really earns in a year. For 8% monthly it is 8.3%. Use it whenever two offers compound at different intervals.",
      ],
      formula: ["Effective yearly rate = (1 + r ÷ n)ⁿ − 1"],
    },
    {
      heading: "The same force works against you",
      paragraphs: [
        "A credit card that charges 3.5% a month doesn't cost 42% a year. Compounded, it is about 51%. Debt grows by the same formula as savings, and usually at a much higher rate, so clear it first.",
        "For deposits in Indian banks, which treat odd days differently, use the [FD and RD calculator](/tools/fd-rd-calculator).",
      ],
    },
  ],
  useCases: [
    "Solving simple and compound interest questions from school.",
    "Estimating what savings will be worth in ten or twenty years.",
    "Comparing accounts that add interest at different intervals.",
    "Showing a child or a class why saving early pays.",
  ],
  faq: [
    {
      question:
        "What is the compound interest on ₹1,00,000 at 8% for 10 years?",
      answer:
        "₹1,15,892 if interest is added yearly, for a balance of ₹2,15,892. With quarterly compounding the interest is ₹1,20,804.",
    },
    {
      question: "What is the difference between simple and compound interest?",
      answer:
        "Simple interest is charged only on the original amount. Compound interest is also charged on interest already added.",
    },
    {
      question: "How long does money take to double?",
      answer:
        "At 8% added yearly, about 9 years. A quick estimate is 72 divided by the rate.",
    },
    {
      question: "When are the monthly additions counted?",
      answer:
        "At the end of each month, so the first one starts earning from the second month.",
    },
    {
      question: "Does it include tax?",
      answer:
        "No. Interest is usually taxable, so what you keep may be less. Enter an after-tax rate for a closer estimate.",
    },
  ],
});
