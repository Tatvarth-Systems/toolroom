import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your last basic salary per month, as written in your contract.",
    "Add your first and last day in the job.",
    "Enter the days you were absent without pay, if there were any.",
    "For part-time work, set your hours as a share of full time.",
    "Read the gratuity, the date it must be paid by and how it was worked out.",
  ],
  sections: [
    {
      heading: "How gratuity is worked out",
      paragraphs: [
        "Employees from abroad in the UAE's private sector earn 21 days of basic pay for each of the first five years, and 30 days for each year after that. You need one full year in the job. After it, part of a year counts in proportion.",
        "Take a basic salary of AED 10,000 and service from 1 March 2020 to 31 December 2026. That is 6 years and 306 days. The first five years give 105 days of pay, the rest 55.15 days. At AED 333.33 a day the gratuity is AED 53,384.",
      ],
      formula: [
        "Basic pay per day = basic salary ÷ 30",
        "Up to 5 years: years × 21 × basic pay per day",
        "After 5 years: (105 + years above 5 × 30) × basic pay per day",
      ],
      table: {
        caption: "Gratuity on a basic salary of AED 10,000",
        head: ["Full years", "Days of pay", "Gratuity"],
        rows: [
          ["1", "21", "AED 7,000"],
          ["3", "63", "AED 21,000"],
          ["5", "105", "AED 35,000"],
          ["7", "165", "AED 55,000"],
          ["10", "255", "AED 85,000"],
          ["15", "405", "AED 135,000"],
          ["20", "555", "AED 185,000"],
        ],
      },
    },
    {
      heading: "Basic salary is not your whole salary",
      paragraphs: [
        "Housing, transport, utilities and other allowances don't count. Someone who earns AED 15,000 with a basic salary of AED 7,500 gets half of what they may expect. Look at the contract registered with the ministry, not at the amount that reaches your bank.",
        "Your last basic salary is used for every year, also for the early ones when you earned less. So the split between basic pay and allowances matters when you negotiate a raise.",
      ],
    },
    {
      heading: "What lowers the amount",
      paragraphs: [
        "Days of unpaid absence don't count as service. Your employer may also take off money you owe, such as a loan. And the total can't be more than two years' wages, which this page reads as 24 months of basic pay. That limit is reached after about 25 and a half years.",
        "Part-time workers get a share of the full-time sum: contract hours in a year divided by full-time hours. With 24 hours a week instead of 48, enter 50% and the basic salary a full-time worker would have.",
      ],
    },
    {
      heading: "For employers: what to set aside",
      paragraphs: [
        "Gratuity builds up quietly and falls due within 14 days of the last day. During the first five years it grows by 5.83% of basic pay each month, and by 8.33% after that. The government's optional savings scheme uses the same two percentages: employers pay them into a fund every month, and the fund replaces gratuity for the time the worker is enrolled.",
      ],
    },
  ],
  useCases: [
    "Checking the final settlement before you sign it.",
    "Seeing what another year in the job would add.",
    "Working out the end-of-service cost of a team.",
    "Finding out what months of unpaid leave cost you.",
    "Comparing two offers with the same total but different basic pay.",
  ],
  faq: [
    {
      question: "Do I get full gratuity if I resign?",
      answer:
        "Yes, after one full year. The old law cut gratuity for people who resigned early, and the labour law in force since February 2022 has no such cut. Work through your notice period, or your employer may hold back pay for it.",
    },
    {
      question: "What if I was dismissed for misconduct?",
      answer:
        "Published guides disagree on whether gratuity can be lost after a dismissal without notice under Article 44. Don't accept a zero without asking. The labour ministry, MOHRE, takes complaints and can tell you what applies to your case.",
    },
    {
      question: "Who isn't covered by these rules?",
      answer:
        "UAE nationals have a state pension instead. Domestic workers have a law of their own, and so do employees in the financial free zones DIFC and ADGM. If your employer joined the savings scheme, the fund pays you for that time.",
    },
    {
      question: "Is the day's pay based on 30 days or on working days?",
      answer:
        "This page divides the monthly basic salary by 30, which is the usual way in the UAE. The official summary speaks of days of salary and doesn't name a divisor. If your contract is more generous, the contract counts.",
    },
    {
      question: "Is unused annual leave part of gratuity?",
      answer:
        "No. It is paid on top, together with your last salary and any notice pay. Ask for each amount on its own line in the final settlement, so that you can check them one by one.",
    },
    {
      question: "How are part years counted?",
      answer:
        "This page counts full years from your first day and adds the remaining days divided by 365. Some employers divide all days by 365, which can move the result slightly.",
    },
  ],
});
