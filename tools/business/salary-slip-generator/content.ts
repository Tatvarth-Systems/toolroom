import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Start my salary slip, then fill in the employee and the month.",
    "Type the days to pay for if there were unpaid days. Leave it blank for a full month.",
    "Enter the full monthly pay under Earnings. Unpaid days are cut for you.",
    "Type PF, ESI, tax and any advance under Deductions.",
    "Download the PDF. Press Next employee for the next person, or Next month for the same one.",
  ],
  sections: [
    {
      heading: "Salary slips are now part of the wage law",
      paragraphs: [
        "Section 50 of the Code on Wages tells employers to give a wage slip. The central rules made under it in 2026 set the layout, called Form V, and say the slip must reach the employee on or before the day wages are paid. It can be on paper or sent electronically, so a PDF is fine.",
        "The central rules cover workplaces under the central government, such as railways, mines, banks and major ports. Most private shops, offices and factories come under their state's rules, which may use a slightly different form. Form V is a sound base, but check your state labour department's version.",
      ],
    },
    {
      heading: "What Form V asks for",
      paragraphs: ["The slip made here has a place for each of these."],
      table: {
        caption: "Form V details and where to enter them",
        head: ["Form V detail", "Where it goes in this tool"],
        rows: [
          [
            "Establishment's name and address, date of issue, period",
            "Your business, and Month and days",
          ],
          [
            "Employee's name, designation, father's, mother's or spouse's name",
            "Employee",
          ],
          ["UAN and bank account number", "Employee"],
          [
            "Rate of wages: basic, dearness allowance, other allowances",
            "Earnings, shown as Monthly rate",
          ],
          ["Attendance", "Days to pay for"],
          ["Overtime wages, gross wages", "Earnings"],
          ["Deductions: PF, ESI, others", "Deductions"],
          ["Net wages paid", "Worked out for you"],
        ],
      },
    },
    {
      heading: "How unpaid days are cut",
      paragraphs: [
        "Each monthly amount is multiplied by the days paid for and divided by the days in the month. In the example the basic pay is ₹15,000 and the employee is paid for 28 days out of 30, so the slip shows ₹14,000. Overtime and bonuses aren't cut. Untick Cut for unpaid days on any other row that shouldn't change.",
        "Employers divide by different numbers: the days in that month, a flat 30, or 26 working days. Follow your appointment letter or company policy, and use the same method every month.",
      ],
      formula: [
        "Pay for the month = monthly amount × days paid ÷ days in a full month",
      ],
    },
    {
      heading: "PF, ESI and other deductions",
      paragraphs: [
        "You type these in. They depend on how your establishment is registered, the employee's pay and choices, and state rules for professional tax, so a guess could be wrong. Take the figures from your PF and ESI challans or from your accountant.",
        "One recent change to check: the wage ceiling for compulsory PF went up from ₹15,000 to ₹25,000 a month on 17 September 2026. Staff who were outside PF because they earned between the two may now have to be covered.",
        "The Code also caps deductions at 50% of wages for any wage period. The tool warns you when they cross half of gross pay.",
      ],
    },
    {
      heading: "Keep employee details private",
      paragraphs: [
        "A slip holds a bank account number, a UAN and what someone earns. Everything you type here stays in your browser. If others use the same computer, leave Remember on this device off. Many employers print only the last four digits of the bank account, and you can do the same.",
      ],
    },
  ],
  useCases: [
    "Shops and clinics with a few staff and no payroll software.",
    "Startups paying their first employees.",
    "Households giving a driver or cook proof of income for a loan.",
    "Contractors who need wage slips for workers at a site.",
    "Accountants making a missing slip for a past month.",
  ],
  faq: [
    {
      question: "Is it compulsory to give a salary slip in India?",
      answer:
        "The Code on Wages says every employer must issue wage slips. The exception is an employer with up to five people in farm or domestic work. Which form to use depends on the central or state rules that cover you.",
    },
    {
      question: "Does a salary slip need a signature or stamp?",
      answer:
        "The central form needs the employer's signature when it is kept on paper. For a PDF, companies often send it unsigned, but banks may ask for a signed and stamped copy for a loan or visa.",
    },
    {
      question: "What is the difference between gross pay and net pay?",
      answer:
        "Gross pay is everything earned in the month before anything is held back. Net pay is what reaches the bank account after PF, ESI, tax and other deductions.",
    },
    {
      question: "Should the employer's PF share be on the slip?",
      answer:
        "Form V doesn't ask for it, and it isn't a deduction from the employee's pay. If you want to show it, write it in Notes so it doesn't change the net pay.",
    },
    {
      question: "Can I make a salary slip for an earlier month?",
      answer:
        "Yes, pick the month and year. Set the date of issue to the day you are really making it, not to a date in the past.",
    },
    {
      question:
        "Can I use this to make a salary slip for myself to get a loan?",
      answer:
        "Only if it shows pay you really received from your own registered business. A slip with made-up pay or an employer you don't work for is fraud, and lenders compare slips with bank statements and tax records.",
    },
  ],
});
