import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a fixed deposit or a recurring deposit.",
    "Enter the amount, your bank's rate and the term. A fixed deposit can be in days, such as 444.",
    "For a fixed deposit, choose if interest is added to it or paid out to you.",
    "Read the maturity amount and the interest, with the steps below.",
  ],
  sections: [
    {
      heading: "How banks work out an FD",
      paragraphs: [
        "Most Indian banks add interest to a fixed deposit every quarter. ₹1,00,000 at 7% for 5 years goes through 20 quarters at 1.75% each and matures at ₹1,41,478.",
        "Few terms are an exact number of quarters. A 444-day deposit has 4 full quarters and 79 days. The full quarters compound, and the days left over earn simple interest on a 365-day year. The same ₹1,00,000 at 7% matures at ₹1,08,810. For terms under six months, many banks pay only simple interest, and so does this calculator.",
      ],
      formula: [
        "Maturity = P × (1 + r ÷ 4)^(quarters)",
        "Days left over: Maturity × r × days ÷ 365",
      ],
    },
    {
      heading: "Yield and rate are different numbers",
      paragraphs: [
        "Banks advertise both a rate and an annualised yield, and the yield always looks better. The rate is what they apply each quarter. The effective yield is what a full year earns once the interest has compounded. Compare rates with rates and yields with yields.",
      ],
      table: {
        caption: "Effective yearly yield with quarterly compounding",
        head: ["FD rate", "Yield"],
        rows: [
          ["6%", "6.14%"],
          ["6.5%", "6.66%"],
          ["7%", "7.19%"],
          ["7.5%", "7.71%"],
          ["8%", "8.24%"],
        ],
      },
    },
    {
      heading: "Taking the interest as income",
      paragraphs: [
        "If you need regular income, the bank can pay the interest out. ₹1,00,000 at 7% gives ₹1,750 a quarter. Monthly payouts are ₹579.96, a little less than a third of that, because the bank discounts interest it pays before the quarter ends. Nothing compounds, so the total over 5 years is ₹35,000 in place of ₹41,478.",
      ],
    },
    {
      heading: "Recurring deposits",
      paragraphs: [
        "In an RD you pay in every month, so each instalment earns for a different length of time. ₹5,000 a month at 7% for 5 years returns ₹3,59,664 on ₹3,00,000 paid in. That is less than half the interest of a ₹3,00,000 FD, ₹1,24,433, and it is not a bad deal. On average your money was in the bank for only about half the time.",
      ],
      formula: ["Maturity = Sum of R × (1 + r ÷ 4)^(months held ÷ 3)"],
    },
    {
      heading: "Tax and early withdrawal",
      paragraphs: [
        "Interest on deposits is taxed at your slab rate, and the bank may deduct TDS once it passes a yearly limit. The [TDS calculator](/tools/tds-calculator) has the current figures. Breaking a deposit early usually means a lower rate and a small penalty, so splitting one big deposit into a few smaller ones gives you more freedom.",
      ],
    },
  ],
  useCases: [
    "Comparing FD rates and terms from two banks.",
    "Checking the maturity amount printed on a deposit receipt.",
    "Planning monthly income from a retirement deposit.",
    "Deciding between an RD and a lump-sum deposit.",
  ],
  faq: [
    {
      question: "What will ₹1 lakh become in an FD after 5 years?",
      answer: "₹1,41,478 at 7% with quarterly compounding, before tax.",
    },
    {
      question: "How much interest does ₹1 lakh earn every month in an FD?",
      answer: "At 7%, about ₹580 a month if you choose a monthly payout.",
    },
    {
      question: "How do I calculate an FD for 444 days?",
      answer:
        "Set the term to days and type 444. Full quarters compound and the remaining days earn simple interest.",
    },
    {
      question: "Why is RD interest lower than FD interest at the same rate?",
      answer:
        "Because the money goes in bit by bit. The last instalment earns interest for only one month.",
    },
    {
      question: "Do senior citizens get a different rate?",
      answer:
        "Usually yes, often a little higher. Enter the senior citizen rate from your bank's rate card.",
    },
    {
      question: "Why is my bank's figure a few rupees different?",
      answer:
        "Banks may round every quarter, count exact calendar days, or treat leap years differently.",
    },
  ],
});
