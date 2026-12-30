import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your salary for the year, or your hourly pay and weekly hours.",
    "Choose where you live, because Scotland has its own tax bands.",
    "Enter your pension contribution and how it is taken from your pay.",
    "Pick your student loan plan, if you are repaying one.",
    "Read your monthly pay, then check the table for the year and the week.",
  ],
  sections: [
    {
      heading: "What comes out of a UK salary",
      paragraphs: [
        "Two deductions apply to nearly everyone. Income Tax starts after the first £12,570 of the year, and so does National Insurance. A pension contribution and a student loan repayment come on top, if you have them.",
        "Take a salary of £35,000 in England, with no pension or loan. Income Tax is £4,486 and National Insurance £1,794.40, so £28,719.60 is left. That is £2,393.30 a month.",
      ],
      table: {
        caption:
          "Take-home pay per month in 2026/27, without pension or student loan",
        head: ["Salary", "England, Wales, NI", "Scotland"],
        rows: [
          ["£25,000", "£1,793.30", "£1,796.61"],
          ["£30,000", "£2,093.30", "£2,096.21"],
          ["£35,000", "£2,393.30", "£2,392.04"],
          ["£40,000", "£2,693.30", "£2,687.88"],
          ["£50,000", "£3,293.30", "£3,168.63"],
          ["£60,000", "£3,779.78", "£3,633.95"],
          ["£80,000", "£4,746.45", "£4,554.78"],
          ["£100,000", "£5,713.12", "£5,438.11"],
        ],
      },
    },
    {
      heading: "Tax bands for 2026/27",
      paragraphs: [
        "In England, Wales and Northern Ireland you pay 20% on income from £12,571 to £50,270, 40% up to £125,140 and 45% above that. National Insurance is 8% between £12,570 and £50,270 and 2% above, wherever in the UK you live.",
        "Scotland splits the same income into six bands: 19%, 20%, 21%, 42%, 45% and 48%. Up to about £33,500 a year you pay slightly less than in England. Above it you pay more, and the gap grows quickly from £43,663, where the 42% rate begins.",
      ],
      formula: [
        "Taxable pay = pay − £12,570",
        "Take-home pay = pay − pension − Income Tax − National Insurance − student loan",
      ],
    },
    {
      heading: "How your pension is taken changes your pay",
      paragraphs: [
        "On £35,000, a 5% contribution puts £1,750 a year in your pension. If it is taken before tax, your take-home pay falls by only £1,400, because you pay £350 less tax. With relief at source the result is the same: £1,400 leaves your pay and the provider claims £350 for you.",
        "Salary sacrifice goes further. You agree to a lower salary, so National Insurance falls as well, and the same £1,750 costs you £1,260. Look at your payslip: if gross pay itself is lower by the contribution, it is salary sacrifice.",
      ],
    },
    {
      heading: "Student loan repayments",
      paragraphs: [
        "You repay 9% of what you earn above your plan's threshold, however much you owe. A Postgraduate Loan takes another 6% above £21,000. The repayment is worked out for each payday, so one month with a bonus can trigger it even if your yearly pay is low.",
      ],
      table: {
        caption: "Repayment thresholds for 2026/27, and the cost at £35,000",
        head: ["Plan", "Threshold per year", "Repayment per month"],
        rows: [
          ["Plan 1", "£26,900", "£60"],
          ["Plan 2", "£29,385", "£42"],
          ["Plan 4", "£33,795", "£9"],
          ["Plan 5", "£25,000", "£75"],
        ],
      },
    },
  ],
  useCases: [
    "Comparing two job offers by what you would really receive.",
    "Checking what a pay rise is worth each month.",
    "Seeing what moving to or from Scotland does to your pay.",
    "Deciding whether you can afford to pay more into your pension.",
    "Setting a budget before the first payslip from a new job.",
  ],
  faq: [
    {
      question: "Why is my payslip a little different?",
      answer:
        "A different tax code is the usual reason, for example after a job change, with a company car or with unpaid tax from an earlier year. Payroll also rounds thresholds each payday, which moves the result by pence.",
    },
    {
      question: "Why does extra pay above £100,000 leave so little?",
      answer:
        "You lose £1 of your tax-free allowance for every £2 above £100,000. In England that makes the real rate 62% with National Insurance until £125,140, and about 69.5% in Scotland. Many people pay more into a pension at that point.",
    },
    {
      question: "Which student loan plan am I on?",
      answer:
        "It depends on where and when you started. English courses since August 2023 are usually Plan 5, and loans from Scotland are Plan 4. Your online student loan account shows the plan. Choosing the wrong one can cost you, so check it.",
    },
    {
      question: "What will change in April 2027?",
      answer:
        "Student loan thresholds move: £28,005 for Plan 1, £26,025 for Plan 5, and no change at £29,385 for Plan 2 and £21,000 for postgraduate loans. Scotland has proposed wider tax bands for 2027/28 that were not yet law when this page was checked in December 2026. This page covers pay until 5 April 2027.",
    },
    {
      question: "Do I pay National Insurance after State Pension age?",
      answer:
        "No. Employees stop paying it from State Pension age, though Income Tax goes on. Tick the box and the calculator leaves it out. Your employer still pays their own share.",
    },
    {
      question: "Can I use this if I am self-employed?",
      answer:
        "No. Self-employed people pay a different class of National Insurance at other rates, and they pay it with their tax return. This calculator is for employees who are paid through payroll.",
    },
  ],
});
