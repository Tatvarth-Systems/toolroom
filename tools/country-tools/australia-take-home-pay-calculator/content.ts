import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick what you know: your salary, a package that includes super, or an hourly rate.",
    "Say whether you are a resident for tax, a foreign resident or on a working holiday.",
    "Tick the boxes for a study loan and private hospital cover, if they apply.",
    "Read your pay per fortnight, then the month and the year in the table.",
  ],
  sections: [
    {
      heading: "What comes out of your pay in 2026-27",
      paragraphs: [
        "An Australian resident pays no tax on the first $18,200, then 15% up to $45,000, 30% up to $135,000, 37% up to $190,000 and 45% above that. The 2% Medicare levy comes on top. On $90,000 that is $17,520 of tax and $1,800 of Medicare levy, which leaves $70,680 a year or $2,718.46 a fortnight.",
        "Your employer's super isn't taken from this. It is 12% on top of your salary, unless your contract quotes a package.",
      ],
      table: {
        caption: "Take-home pay per fortnight for residents in 2026-27",
        head: ["Salary", "No study loan", "With study loan"],
        rows: [
          ["$50,000", "$1,672.31", "$1,672.31"],
          ["$60,000", "$1,933.85", "$1,933.85"],
          ["$70,000", "$2,195.38", "$2,192.66"],
          ["$80,000", "$2,456.92", "$2,396.51"],
          ["$90,000", "$2,718.46", "$2,600.35"],
          ["$100,000", "$2,980.00", "$2,804.20"],
          ["$120,000", "$3,503.08", "$3,211.89"],
          ["$150,000", "$4,247.31", "$3,767.44"],
        ],
      },
    },
    {
      heading: "Salary plus super, or a package?",
      paragraphs: [
        "Job ads mix the two, and the gap is large. $100,000 plus super means $100,000 of pay and $12,000 of super. A package of $100,000 means $89,286 of pay and $10,714 of super, or $280 less in your account each fortnight.",
        "If an ad says “inclusive of super”, “total package” or “TRP”, choose the package option. Ask before you sign when it isn't clear.",
      ],
      formula: [
        "Pay = package ÷ 1.12",
        "Take-home pay = pay − salary sacrifice − income tax − Medicare levy − study loan",
      ],
    },
    {
      heading: "HELP and other study loans",
      paragraphs: [
        "You repay nothing until your income passes $69,528. Above that it is 15 cents of each extra dollar up to $129,717, then 17 cents. From $186,051 it is 10% of your whole income. On $90,000 you repay $3,071 in the year.",
        "Repayment is based on income, not on what you owe. Money you put into super by salary sacrifice still counts as income here, so it doesn't lower the repayment.",
      ],
    },
    {
      heading: "Working holiday and foreign residents",
      paragraphs: [
        "On a 417 or 462 visa you pay 15% from the first dollar up to $45,000, if your employer is registered for this rate. On $35,000 that is $5,250. A foreign resident pays 30% from the first dollar. Neither gets the tax-free threshold, and foreign residents pay no Medicare levy.",
        "Residence for tax isn't the same as your visa. Someone who came to live and work in one place for a year or more is often a resident, even without a permanent visa. The tax office has a test for it on its website.",
      ],
    },
    {
      heading: "What the tax return changes",
      paragraphs: [
        "Three things don't show in your pay. The low income tax offset is worth up to $700 and fades out at about $66,667. The Medicare levy surcharge costs single people without private hospital cover 1% to 1.5% once they earn more than $105,000. The page tells you when either applies.",
        "The third is new for 2026–27. You can claim a standard deduction of up to $1,000 for work expenses without having spent the money or kept receipts. It isn't counted here, and any work expenses you claim in the usual way reduce it.",
      ],
    },
  ],
  useCases: [
    "Comparing an offer plus super with one that includes it.",
    "Checking the first payslip in a new job.",
    "Seeing how much HELP will take from a pay rise.",
    "Working out what a backpacker job really pays.",
    "Deciding whether hospital cover costs less than the surcharge.",
  ],
  faq: [
    {
      question: "Which year do the rates cover?",
      answer:
        "1 July 2026 to 30 June 2027. From 1 July 2027 the 15% rate falls to 14%, which is worth up to $268 a year. Loan and Medicare limits usually change each year too.",
    },
    {
      question: "What if I have two jobs?",
      answer:
        "Claim the tax-free threshold from one job only, normally the one that pays more. The second employer then holds back more tax. Enter both incomes together here to see the right total for the year.",
    },
    {
      question: "Does the hourly option suit casual work?",
      answer:
        "Yes. Enter your rate with the casual loading. It assumes that you work every week of the year, so lower the hours if you have quiet weeks or take unpaid time off.",
    },
    {
      question: "Why is the Medicare levy lower or missing on a small income?",
      answer:
        "Single people with a taxable income up to $28,011 pay none, and the levy grows step by step until $35,013. Families and many pensioners have higher limits, which this page doesn't work out.",
    },
    {
      question: "Is salary sacrifice into super worth it?",
      answer:
        "The money is normally taxed at 15% in the fund instead of your own rate, but you can't touch it until you retire. Your employer's super and your own extra together have a yearly cap of $32,500.",
    },
    {
      question: "Why is my payslip off by a dollar or two?",
      answer:
        "Employers use tax tables that round each payday. Allowances, overtime, leave loading and extra tax you asked for change it more. Any difference is settled with your tax return.",
    },
  ],
});
