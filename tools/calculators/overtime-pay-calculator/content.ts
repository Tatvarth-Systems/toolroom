import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your pay per hour.",
    "Choose the rule: US federal, California, or your own weekly limit and rate.",
    "Fill in the hours you worked on each day of your workweek, without unpaid breaks.",
    "Add a bonus if you were promised one for this week's work.",
    "Read the pay for the week and how each part was worked out.",
  ],
  sections: [
    {
      heading: "Time and a half, step by step",
      paragraphs: [
        "Under US federal law, most hourly workers get one and a half times their regular rate for hours over 40 in a workweek. At $24 an hour, an overtime hour pays $36. A 47-hour week is 40 hours at $24 and 7 hours at $36, which makes $960 plus $252, or $1,212.",
        "The workweek is any fixed period of seven days that your employer sets. Each week stands alone. An employer can't average 50 hours in one week and 30 in the next to avoid overtime. Working on a weekend or a holiday doesn't count as overtime by itself.",
      ],
      formula: [
        "Overtime pay = Hours over the limit × Hourly pay × 1.5",
        "Pay for the week = Ordinary pay + Overtime pay",
      ],
    },
    {
      heading: "California counts by the day as well",
      paragraphs: [
        "Take a week of 13, 9, 8 and 8 hours at $24. That is 38 hours, so federal law gives no overtime and the pay is $912. California gives 5 hours at time and a half and 1 hour at double time, and the pay is $996.",
      ],
      table: {
        caption: "Overtime in California",
        head: ["Hours", "Paid at"],
        rows: [
          ["Over 8 and up to 12 in a day", "1.5 times"],
          ["Over 12 in a day", "2 times"],
          ["Over 40 in a week", "1.5 times"],
          ["First 8 on the seventh day in a row", "1.5 times"],
          ["Over 8 on the seventh day in a row", "2 times"],
        ],
      },
    },
    {
      heading: "Why a bonus raises your overtime",
      paragraphs: [
        "A bonus you were promised, for example for output, quality or attendance, is part of your regular rate. The US Labor Department gives this example: 43 hours at $10 with a $50 bonus. All pay before the overtime extra is $480, or about $11.16 for each hour. The three overtime hours earn half of that on top, so the week pays $496.74.",
        "Many payslips leave this step out. A gift the employer didn't promise, such as a holiday bonus, usually doesn't count. California has its own method for flat bonuses, so the bonus box is hidden there.",
      ],
    },
    {
      heading: "Who gets overtime",
      paragraphs: [
        "In the US, some salaried office, professional and sales jobs are exempt. The title alone doesn't decide it. The duties and the salary do. If you are paid a salary but not exempt, you still get overtime, and the regular rate is the week's salary divided by the hours it covers.",
        "Other countries have their own rules, and in some there is no legal overtime rate at all. In the UK, for instance, it depends on your contract. Use the third option to enter what applies to you. To add up shifts from start and finish times first, use the [timesheet calculator](/tools/timesheet-calculator).",
      ],
    },
  ],
  useCases: [
    "Checking a payslip after a long week.",
    "Working out payroll for hourly staff.",
    "Seeing what an extra shift would bring in.",
    "Comparing overtime under federal and California rules.",
  ],
  faq: [
    {
      question: "What is time and a half for $20 an hour?",
      answer: "$30 an hour. Multiply the hourly pay by 1.5.",
    },
    {
      question: "Is overtime after 8 hours or after 40 hours?",
      answer:
        "Under US federal law it is after 40 hours in a workweek. California and a few other states also count hours over a daily limit.",
    },
    {
      question: "Is overtime tax-free in the US now?",
      answer:
        "Not fully. For 2025 to 2028 you can deduct the extra part of the pay, the half in time and a half, from income for federal income tax. The most is $12,500, or $25,000 on a joint return, and it shrinks above $150,000 of income ($300,000 joint).",
    },
    {
      question: "Do sick days and holidays count towards 40 hours?",
      answer:
        "No. Only hours you worked count. Eight hours of paid leave and 36 hours of work is not overtime.",
    },
    {
      question: "Can I agree to work without overtime pay?",
      answer:
        "If US overtime law covers you, no. The right can't be waived. If you worked hours that were not approved, they still have to be paid.",
    },
  ],
});
