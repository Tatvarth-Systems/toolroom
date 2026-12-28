import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the CTC and the part of it that is variable or a bonus.",
    "Set basic pay as a share. Your offer letter shows it; half is common.",
    "Choose how PF is cut and whether gratuity is counted in the CTC.",
    "Pick your tax regime and enter profession tax if your state has it.",
    "Tick Compare with a second offer to see both side by side.",
  ],
  sections: [
    {
      heading: "Where the CTC goes",
      paragraphs: [
        "CTC means cost to company: everything the employer spends on you in a year. Some of it never appears on your payslip. The employer's PF share goes to your PF account and pension, the gratuity share is only paid when you leave, and insurance goes to an insurer.",
        "From the rest, your own 12% PF, income tax and profession tax are cut. What remains is your in-hand salary.",
      ],
      formula: [
        "Gross pay = CTC − employer's PF − gratuity − insurance",
        "In hand = gross pay − your PF − income tax − profession tax",
      ],
    },
    {
      heading: "In-hand salary for common packages",
      paragraphs: [
        "These figures use the new regime, basic pay at half of the CTC, gratuity inside the CTC, no variable pay and ₹2,500 of profession tax.",
      ],
      table: {
        caption: "Monthly in-hand salary, tax year 2026-27",
        head: ["CTC", "PF on ₹25,000", "PF on all basic pay"],
        rows: [
          ["₹6 lakh", "₹42,590", "₹42,590"],
          ["₹8 lakh", "₹58,856", "₹56,856"],
          ["₹10 lakh", "₹75,122", "₹71,122"],
          ["₹12 lakh", "₹91,388", "₹85,388"],
          ["₹15 lakh", "₹1,08,599", "₹1,00,301"],
          ["₹20 lakh", "₹1,41,876", "₹1,29,332"],
          ["₹25 lakh", "₹1,72,658", "₹1,56,128"],
          ["₹30 lakh", "₹2,00,943", "₹1,80,687"],
        ],
      },
    },
    {
      heading: "A bigger CTC can pay less each month",
      paragraphs: [
        "Offer A is ₹12 lakh with ₹1 lakh variable. Offer B is ₹13.5 lakh with ₹3 lakh variable. A pays ₹83,255 a month and B pays ₹79,188, though B costs the employer ₹1.5 lakh more.",
        "B wins over the year only if the variable part is paid in full. Ask what share was paid in the last two years, and if you get it when you leave before the payout date.",
      ],
    },
    {
      heading: "PF on ₹25,000 or on all of basic pay",
      paragraphs: [
        "Since 17 September 2026 the wage ceiling for PF is ₹25,000 a month, up from ₹15,000. Many employers cut 12% only up to the ceiling, which is ₹3,000. Others use all of basic pay. The second lowers your in-hand pay, but the money is yours and the employer adds the same.",
        "The [EPF calculator](/tools/epf-calculator) shows what the difference becomes by the time you retire.",
      ],
    },
    {
      heading: "Basic pay below half",
      paragraphs: [
        "Under the labour codes in force since 21 November 2025, wages for PF and gratuity can't be less than half of the whole pay. If the basic pay in your offer is lower, the employer may have to count PF and gratuity on more. The page uses the basic pay you enter, so try 50% as well.",
      ],
    },
  ],
  useCases: [
    "Checking an offer letter before you accept it.",
    "Choosing between a higher CTC and a higher fixed pay.",
    "Planning rent or an EMI around what really reaches the bank.",
    "Explaining a payslip to a new employee.",
  ],
  faq: [
    {
      question: "What is the in-hand salary for 12 LPA?",
      answer:
        "About ₹91,400 a month in the new regime, with basic pay at half, PF on ₹25,000, gratuity in the CTC and no variable pay. With PF on all of the basic pay it is about ₹85,400.",
    },
    {
      question: "Is the employer's PF part of my CTC?",
      answer:
        "Almost always. The employer's 12% is a cost for them, so it is inside the CTC, and your own 12% is then cut from the pay. That is why PF seems to be taken twice.",
    },
    {
      question: "Does the monthly figure include my bonus?",
      answer:
        "No. Variable pay is shown on its own line after the tax it adds, because it isn't paid every month and may not be paid in full.",
    },
    {
      question: "What about ESI?",
      answer:
        "Employees earning up to ₹21,000 a month in covered establishments pay 0.75% for ESI. Enter the amount from your payslip under Other cuts per month.",
    },
    {
      question: "Why is my first payslip lower than this?",
      answer:
        "The first month may cover fewer days, and payroll spreads the year's tax over the months left. Joining in the middle of the year also means less income and often less tax in total.",
    },
  ],
});
