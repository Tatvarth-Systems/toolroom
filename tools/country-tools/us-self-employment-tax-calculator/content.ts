import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the tax year.",
    "Enter your self-employment income, then the business expenses you can deduct.",
    "Pick your filing status. It matters only at higher incomes.",
    "If you also have a job, add your W-2 wages so the Social Security limit is shared correctly.",
    "Read the yearly total, the amount for each quarter and the deduction it gives you.",
  ],
  sections: [
    {
      heading: "Why freelancers owe 15.3%",
      paragraphs: [
        "An employee pays 7.65% of their wages for Social Security and Medicare, and the employer pays the same again. When you work for yourself, you are both, so you pay the whole 15.3%. It is separate from income tax, and you can owe it even in a year when your income tax is zero.",
        "The tax applies to 92.35% of your profit, not all of it. That makes up for the share an employer would have paid. The real cost is therefore about 14.1% of profit until you reach the Social Security limit.",
      ],
      formula: [
        "Net earnings = (income − expenses) × 92.35%",
        "Self-employment tax = net earnings × 12.4% + net earnings × 2.9%",
      ],
    },
    {
      heading: "A worked example for 2026",
      paragraphs: [
        "You bill $72,000 and spend $12,000 on the business, so your profit is $60,000. Of that, $55,410 counts. Social Security takes $6,871 and Medicare $1,607, which makes $8,478 for the year. Half of it, $4,239, comes off your income when you work out income tax.",
      ],
      table: {
        caption: "2026 self-employment tax for a single filer with no job",
        head: ["Profit", "Self-employment tax"],
        rows: [
          ["$10,000", "$1,413"],
          ["$25,000", "$3,532"],
          ["$50,000", "$7,065"],
          ["$100,000", "$14,130"],
          ["$200,000", "$28,234"],
        ],
      },
    },
    {
      heading: "The Social Security limit and the extra Medicare tax",
      paragraphs: [
        "The 12.4% part stops once your wages and net earnings together reach a yearly limit. The 2.9% Medicare part has no limit. If your job already pays you more than the limit, your side work carries Medicare only.",
        "High earners pay another 0.9% for Medicare above a threshold: $200,000 for most people, $250,000 for a married couple filing jointly and $125,000 for married people filing separately. Wages use up that threshold first.",
      ],
      table: {
        caption: "Earnings that Social Security tax applies to",
        head: ["Tax year", "Limit"],
        rows: [
          ["2026", "$184,500"],
          ["2027", "$192,300"],
        ],
      },
    },
    {
      heading: "Paying through the year",
      paragraphs: [
        "Nobody withholds this tax for you. If you expect to owe $1,000 or more in total, you generally have to pay in four parts. For 2026 the dates were April 15, June 15 and September 15, 2026, with the last on January 15, 2027. You can be charged a penalty for paying too little along the way.",
        "The quarterly figure here covers self-employment tax only, so add your income tax to it. Many freelancers move a fixed share of every payment into a separate account. When you set your prices, put this tax in your costs with the [freelance rate calculator](/tools/freelance-rate-calculator).",
      ],
    },
  ],
  useCases: [
    "Contractors who received a 1099 for the first time.",
    "Employees with a side business.",
    "Freelancers setting money aside for quarterly payments.",
    "Couples estimating tax on a joint return.",
    "Business owners comparing a salary with self-employment.",
  ],
  faq: [
    {
      question: "How much can I earn before I owe self-employment tax?",
      answer:
        "You owe it once your net earnings reach $400 for the year. Because only 92.35% of profit counts, that means a profit of about $433.",
    },
    {
      question: "Is this the same as income tax?",
      answer:
        "No. This covers Social Security and Medicare only. Federal income tax, and state tax where there is one, come on top.",
    },
    {
      question: "Can I deduct self-employment tax?",
      answer:
        "You can deduct half of it when working out your income tax, even if you don't itemize. It lowers your income tax, but not the self-employment tax itself. The extra 0.9% Medicare tax can't be deducted.",
    },
    {
      question: "I live outside the US and have American clients. Do I owe it?",
      answer:
        "Generally not. The IRS says people who are neither US citizens nor residents don't pay self-employment tax. US citizens and residents usually owe it even while living abroad.",
    },
    {
      question: "I have a job and a side business. How does that work?",
      answer:
        "Your wages count first towards the Social Security limit. If they pass it, your side profit is charged only the 2.9% for Medicare. Enter your W-2 wages to see the effect.",
    },
    {
      question: "Does an LLC avoid this tax?",
      answer:
        "Not by itself. The profit of a single-member LLC is normally taxed as if you were a sole proprietor. Choosing to be taxed as an S corporation changes the picture, so ask a tax adviser about that.",
    },
  ],
});
