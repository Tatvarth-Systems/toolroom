import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your salary for the year, or your hourly pay and weekly hours.",
    "Choose the province or territory where you work.",
    "Add the share of pay that goes to an RRSP or pension plan at work, if any.",
    "Read what reaches your account every two weeks, then the month and the year.",
    "Scroll down to see the same pay in every other province.",
  ],
  sections: [
    {
      heading: "What is taken from a Canadian paycheque",
      paragraphs: [
        "Four things: federal tax, provincial tax, the Canada Pension Plan (CPP) and Employment Insurance (EI). On $70,000 in Ontario in 2027, federal tax is $7,129, provincial tax $3,801, CPP $3,824 and EI $1,148. That leaves $54,098, or $2,080.69 every two weeks.",
        "Tax is worked out the way payroll does it, with the formulas the Canada Revenue Agency publishes for employers. The basic personal amount, the Canada employment amount and credits for CPP and EI are included.",
      ],
      formula: [
        "CPP = (pay up to $76,700 − $3,500) × 5.75%",
        "EI = pay up to $70,800 × 1.64%",
        "Take-home pay = pay − savings − federal tax − provincial tax − CPP − EI",
      ],
    },
    {
      heading: "The same salary in four provinces",
      paragraphs: [
        "Provincial tax makes the difference. At $70,000, someone in Nova Scotia takes home $310 less each month than someone in British Columbia. The full list of 12 under the calculator uses your own salary.",
      ],
      table: {
        caption: "Take-home pay per month in 2027, without RRSP or pension",
        head: ["Salary", "Ontario", "B.C.", "Alberta", "Nova Scotia"],
        rows: [
          ["$50,000", "$3,357.93", "$3,392.48", "$3,392.63", "$3,208.04"],
          ["$60,000", "$3,967.59", "$3,997.09", "$3,994.59", "$3,753.09"],
          ["$70,000", "$4,508.17", "$4,549.93", "$4,534.71", "$4,240.39"],
          ["$80,000", "$5,047.90", "$5,114.15", "$5,080.82", "$4,732.24"],
          ["$100,000", "$6,203.04", "$6,293.11", "$6,222.01", "$5,763.90"],
          ["$150,000", "$8,740.16", "$8,974.33", "$8,986.06", "$8,216.83"],
        ],
      },
    },
    {
      heading: "What changed for 2027",
      paragraphs: [
        "The CPP rate for employees fell from 5.95% to 5.75%, which is worth up to $146 a year before tax. Pay between $76,700 and $87,400 carries a second CPP contribution of 4%. The lowest federal tax rate is 14%, on income up to $60,044.",
        "British Columbia froze its tax brackets at 2026 levels, while Newfoundland and Labrador raised its basic personal amount to $15,495.",
      ],
    },
    {
      heading: "Saving through payroll",
      paragraphs: [
        "Money that goes straight from your pay to a group RRSP or a registered pension plan lowers your tax at once. In Ontario, 5% of $70,000 puts $3,500 a year away and costs $2,462 of take-home pay. CPP and EI don't change, because they are based on your full pay.",
        "If you pay into an RRSP yourself, you get the same tax back after you file your return. Many employers match part of a group plan, so check what yours offers first.",
      ],
    },
  ],
  useCases: [
    "Comparing job offers in two provinces by what you would keep.",
    "Checking your first pay stub of 2027.",
    "Seeing what a raise is worth on each paycheque.",
    "Planning a move to Canada with a job offer in hand.",
    "Deciding how much to put into a group RRSP.",
  ],
  faq: [
    {
      question: "Why isn't Quebec covered?",
      answer:
        "Quebec collects its own income tax and has its own pension plan and parental insurance, with separate forms and rates. Leaving it out is better than a wrong figure. Revenu Québec has a free calculator called WebRAS for employers.",
    },
    {
      question: "Why do my paycheques get bigger late in the year?",
      answer:
        "CPP and EI stop once you reach the yearly maximum. In 2027 that is $4,209 for CPP, up to $428 for the second contribution and $1,161 for EI. This page spreads them over the whole year.",
    },
    {
      question: "Which province counts if I work from home?",
      answer:
        "Payroll uses the province of the workplace you report to, or the one your employer is tied to if you work from home. On your tax return, the province where you live on December 31 decides, so you may get money back or owe some.",
    },
    {
      question: "Why does my pay stub show a different tax amount?",
      answer:
        "Your TD1 forms may claim more than the basic amount, for example for a spouse or tuition. Union dues, taxable benefits and bonuses also change it. Those aren't asked here, which is one reason this tool is marked Beta.",
    },
    {
      question: "Are the territories different?",
      answer:
        "Yes. The Northwest Territories and Nunavut take a payroll tax of 2% from wages, and it is included here. People who live in the north can also claim a residency deduction on their return, which isn't.",
    },
    {
      question: "Can self-employed people use it?",
      answer:
        "No. They pay both halves of CPP, usually no EI, and settle tax through their return. The result here would be far too high.",
    },
  ],
});
