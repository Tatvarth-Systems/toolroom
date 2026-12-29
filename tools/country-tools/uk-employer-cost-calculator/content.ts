import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the salary and how many people earn it.",
    "Choose the kind of employee, because some cost no employer's National Insurance.",
    "Set your pension contribution and what it is worked out on.",
    "Tick the Employment Allowance if your business claims it.",
    "Read the yearly cost and what an hour of real work costs you.",
  ],
  sections: [
    {
      heading: "What an employee costs beyond the salary",
      paragraphs: [
        "On top of pay, an employer in the UK pays its own National Insurance and a pension contribution. A salary of £30,000 brings £3,750 of National Insurance and £713 of pension, so the employee costs £34,463 a year. That is 14.9% more than the salary.",
      ],
      table: {
        caption:
          "Yearly cost in 2026/27 with a 3% pension and no Employment Allowance",
        head: ["Salary", "National Insurance", "Pension", "Total"],
        rows: [
          ["£25,000", "£3,000", "£563", "£28,563"],
          ["£30,000", "£3,750", "£713", "£34,463"],
          ["£35,000", "£4,500", "£863", "£40,363"],
          ["£40,000", "£5,250", "£1,013", "£46,263"],
          ["£50,000", "£6,750", "£1,313", "£58,063"],
          ["£60,000", "£8,250", "£1,321", "£69,571"],
        ],
      },
      formula: [
        "National Insurance = (salary − £5,000) × 15%",
        "Pension = (salary − £6,240, counted up to £50,270) × 3%",
      ],
    },
    {
      heading: "The Employment Allowance can cancel the National Insurance",
      paragraphs: [
        "Most small businesses and charities can claim the Employment Allowance, which takes up to £10,500 a year off employer's National Insurance. One employee on £30,000 then costs £30,713. For three such employees, the bill of £11,250 shrinks to £750.",
        "You have to claim it every tax year, through your payroll software. A company can't claim if its only director is the only person on the payroll who earns enough for this tax. Most work for public bodies rules it out too. If you already use part of the allowance, enter that part.",
      ],
    },
    {
      heading: "Staff who cost less",
      paragraphs: [
        "For employees under 21, apprentices under 25 and veterans in their first civilian job, employer's National Insurance starts at £50,270 instead of £5,000. The employee's own National Insurance stays the same. Your payroll needs the right category letter, or you pay the full amount.",
        "The pension duty is limited too. You must enrol staff from age 22 to State Pension age who earn at least £10,000 a year. Others can often ask to join.",
      ],
    },
    {
      heading: "What an hour of work really costs",
      paragraphs: [
        "Salary divided by hours gives a figure that is too low, because you also pay for holidays. With 37.5 hours a week and 28 days off, an employee works about 46 weeks a year. On £30,000, the full cost comes to £19.81 for each hour worked, though the pay is only £15.38.",
        "Use the higher figure when you price a job or decide between hiring and paying a freelancer. Sick days, training and quiet weeks push it up further.",
      ],
    },
  ],
  useCases: [
    "Setting a budget before you advertise a job.",
    "Finding out what your first employee would cost.",
    "Pricing work so that it covers the people who do it.",
    "Comparing an employee with a freelancer's day rate.",
    "Seeing what a pay rise for the whole team adds up to.",
  ],
  faq: [
    {
      question: "How much is employer's National Insurance?",
      answer:
        "15% of everything an employee earns above £5,000 a year, with no upper limit. That is the rate for the tax year from 6 April 2026 to 5 April 2027. It is paid on top of the salary, not taken from it.",
    },
    {
      question: "Why is it worked out per payday in payroll?",
      answer:
        "Because the law sets weekly and monthly limits as well: £96 a week or £417 a month. If someone earns the same every month, the yearly sum here is within a few pence. Bonuses and part-year jobs can differ.",
    },
    {
      question: "Do I pay National Insurance for staff past State Pension age?",
      answer:
        "Yes. The employee stops paying, but the employer's share goes on at the same rate. Choose “Most employees” for them.",
    },
    {
      question: "What does this leave out?",
      answer:
        "Recruitment, office space, sick pay, employers' liability insurance and payroll software. Add what you know under other costs, as a yearly amount for each employee.",
    },
    {
      question: "Who pays the Apprenticeship Levy?",
      answer:
        "Only employers with a yearly pay bill above £3 million, counted with connected companies. It is 0.5% of the pay bill, less an allowance of £15,000 a year, so most small firms never meet it.",
    },
    {
      question: "Does a higher salary always cost me 15% more?",
      answer:
        "Slightly more. Each extra £100 of salary costs £115 with National Insurance, and £118 while the 3% pension still applies, which is up to £50,270.",
    },
  ],
});
