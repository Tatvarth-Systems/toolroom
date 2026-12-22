import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose if you know the monthly SIP or have a goal in mind.",
    "Enter the amount, a return you think is reasonable and the number of years.",
    "If you will raise the SIP as your income grows, enter a yearly increase.",
    "Read the estimate, along with what it would be worth in today's money.",
  ],
  sections: [
    {
      heading: "How a SIP grows",
      paragraphs: [
        "A systematic investment plan puts a fixed amount into a mutual fund every month. The first instalments have the longest to grow, so they end up doing most of the work. ₹5,000 a month at 12% becomes about ₹11.62 lakh in 10 years, from ₹6 lakh invested. In 20 years it becomes ₹49.96 lakh from ₹12 lakh.",
      ],
      formula: [
        "Value = P × ((1 + i)ⁿ − 1) ÷ i × (1 + i)",
        "P = monthly SIP, i = yearly return ÷ 12 ÷ 100, n = months",
      ],
      table: {
        caption: "₹5,000 a month at 12%",
        head: ["Years", "You invest", "Estimated value"],
        rows: [
          ["5", "₹3,00,000", "₹4,12,432"],
          ["10", "₹6,00,000", "₹11,61,695"],
          ["15", "₹9,00,000", "₹25,22,880"],
          ["20", "₹12,00,000", "₹49,95,740"],
          ["25", "₹15,00,000", "₹94,88,175"],
          ["30", "₹18,00,000", "₹1,76,49,569"],
        ],
      },
    },
    {
      heading: "What a yearly step-up does",
      paragraphs: [
        "Most people earn more over time, but their SIP stays where it began. Raising ₹5,000 by 10% each year for 20 years takes the estimate from ₹49.96 lakh to ₹99.44 lakh. You invest more, ₹34.36 lakh in place of ₹12 lakh, but in steps that follow your pay.",
      ],
    },
    {
      heading: "Working back from a goal",
      paragraphs: [
        "To reach ₹1 crore in 15 years at 12%, you need about ₹19,819 a month. If that is too much today, a SIP that begins at ₹11,516 and rises 10% a year gets to the same place. The goal mode works out both.",
      ],
    },
    {
      heading: "What the money will buy",
      paragraphs: [
        "₹49.96 lakh sounds like a lot, but it is 20 years away. At 6% inflation it buys what about ₹15.58 lakh buys now. If your goal is a house or a child's education, first find its future price with the [inflation calculator](/tools/inflation-calculator), then use that as the goal.",
      ],
    },
    {
      heading: "Treat the return as a guess",
      paragraphs: [
        "Funds don't pay a steady 12%. Some years are negative, and nothing is guaranteed. Try the plan at 8% and 10% too, and see if it still works. The estimate leaves out expense ratios, exit loads and tax.",
        "Like most SIP calculators, this one divides the yearly return by 12. That makes the real yearly growth slightly higher than the figure you type: 12% becomes 12.68%. For a stricter estimate, enter about 11.4% where you mean 12%.",
      ],
    },
  ],
  useCases: [
    "Setting a monthly amount for a long-term goal.",
    "Seeing what raising a SIP each year would add.",
    "Checking if a retirement or education target is realistic.",
    "Comparing 15 and 20 years before you start.",
  ],
  faq: [
    {
      question: "How much SIP do I need for ₹1 crore?",
      answer:
        "At 12% over 15 years, about ₹19,819 a month. With a 10% yearly step-up you can start at about ₹11,516.",
    },
    {
      question: "What will ₹5,000 a month be worth after 20 years?",
      answer:
        "About ₹49.96 lakh at 12%, of which ₹12 lakh is your own money. At a lower return it will be less.",
    },
    {
      question: "Is a 12% return guaranteed?",
      answer:
        "No. It is an example, not a forecast. Mutual fund values rise and fall, and you can get back less than you put in.",
    },
    {
      question: "What is a step-up SIP?",
      answer:
        "One that rises by a set percentage every year. Many fund houses let you turn it on when you register the SIP.",
    },
    {
      question: "Why does another calculator show a different figure?",
      answer:
        "It may add the money at the end of each month, or turn the yearly return into a monthly one in a different way. This one invests at the start of each month.",
    },
  ],
});
