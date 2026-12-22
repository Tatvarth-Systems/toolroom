import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a question: a future price, the value of future money today, or a return after inflation.",
    "Enter the amount and the number of years, or the return you earn.",
    "Enter an inflation rate that suits what you are planning for.",
    "Read the answer and the year-by-year table.",
  ],
  sections: [
    {
      heading: "What things will cost later",
      paragraphs: [
        "Inflation compounds, just as interest does. At 6% a year, something that costs ₹1,00,000 today will cost ₹1,79,085 in 10 years and ₹3,20,714 in 20. Prices double in about 12 years.",
      ],
      formula: ["Future cost = Price × (1 + inflation)^years"],
      table: {
        caption: "Future cost of ₹1,00,000",
        head: ["Years", "At 4%", "At 6%", "At 8%"],
        rows: [
          ["5", "₹1,21,665", "₹1,33,823", "₹1,46,933"],
          ["10", "₹1,48,024", "₹1,79,085", "₹2,15,892"],
          ["15", "₹1,80,094", "₹2,39,656", "₹3,17,217"],
          ["20", "₹2,19,112", "₹3,20,714", "₹4,66,096"],
          ["30", "₹3,24,340", "₹5,74,349", "₹10,06,266"],
        ],
      },
    },
    {
      heading: "What future money is worth now",
      paragraphs: [
        "Turn the question round and a big number shrinks. At 6% inflation, ₹1 crore received 20 years from now buys what ₹31.18 lakh buys today. After 30 years it is ₹17.41 lakh. Keep this in mind when an insurance or pension plan promises a round figure far in the future.",
      ],
      formula: ["Worth today = Amount ÷ (1 + inflation)^years"],
    },
    {
      heading: "Your return after inflation",
      paragraphs: [
        "If a deposit pays 7% and prices rise 6%, you are not 1% better off but 0.94%. Subtracting is close enough at low rates and drifts further off at high ones. If a savings account pays 3%, you lose about 2.83% of your buying power every year, even though the balance goes up.",
        "Tax comes off first. In a 30% tax slab, before cess, that 7% deposit leaves you 4.9%, which is below 6% inflation.",
      ],
      formula: ["Real return = (1 + return) ÷ (1 + inflation) − 1"],
    },
    {
      heading: "Which inflation rate should I use?",
      paragraphs: [
        "The official figure is an average across a whole basket of goods, and your own costs may be quite different. The Reserve Bank of India aims for 4% consumer inflation, within a band of 2% to 6%. School fees and hospital bills have often gone up faster, so many planners use 8% to 10% for those.",
        "No one knows the next 20 years. Run a low, a middle and a high rate, and plan for the middle one with some room to spare. Then use the [SIP calculator](/tools/sip-calculator) to see what you need to save.",
      ],
    },
  ],
  useCases: [
    "Estimating the cost of a degree for a child who is five today.",
    "Checking what a pension or insurance payout will really buy.",
    "Finding out if a fixed deposit keeps up with prices.",
    "Setting a savings goal in future money.",
  ],
  faq: [
    {
      question: "What will ₹1 crore be worth after 20 years?",
      answer: "At 6% inflation it will buy what about ₹31.18 lakh buys today.",
    },
    {
      question: "How do I calculate return after inflation?",
      answer:
        "Divide 1 plus the return by 1 plus inflation, then take away 1. For 12% and 6% that is 1.12 ÷ 1.06 − 1, or 5.66%.",
    },
    {
      question: "How long does it take for prices to double?",
      answer: "About 17.7 years at 4%, 11.9 years at 6% and 9 years at 8%.",
    },
    {
      question: "Does it use past inflation data?",
      answer:
        "No. You choose the rate. That suits planning ahead, but it can't tell you what a 1995 price equals today.",
    },
    {
      question: "Can I enter a negative rate?",
      answer:
        "Yes, for falling prices. It is rare for a whole economy, but common for things such as electronics.",
    },
  ],
});
