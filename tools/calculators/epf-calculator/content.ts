import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your basic pay with dearness allowance.",
    "Choose if PF is cut on pay up to ₹25,000 or on all of it. Your payslip tells you.",
    "Untick the pension scheme if your passbook shows no pension contribution.",
    "Add your balance, the years to go and a yearly raise.",
    "Try an extra contribution to see what it adds.",
  ],
  sections: [
    {
      heading: "How the 12% is split",
      paragraphs: [
        "You pay 12% of your PF wages and all of it goes to your PF account. Your employer pays 12% too. From that, 8.33% of wages up to ₹25,000 goes to the pension scheme (EPS), and only the rest reaches your PF.",
        "The employer also pays 0.5% for insurance and 0.5% for administration. These don't come from you or your balance.",
      ],
      table: {
        caption: "Monthly contributions since October 2026",
        head: ["PF wages", "You", "Employer to pension", "Employer to PF"],
        rows: [
          ["₹15,000", "₹1,800", "₹1,250", "₹550"],
          ["₹20,000", "₹2,400", "₹1,666", "₹734"],
          ["₹25,000", "₹3,000", "₹2,083", "₹917"],
        ],
      },
    },
    {
      heading: "The new ₹25,000 ceiling",
      paragraphs: [
        "The Labour Ministry raised the wage ceiling from ₹15,000 to ₹25,000 on 17 September 2026. Employees with PF wages up to ₹25,000 now have to be members of the PF, the pension scheme and the insurance scheme.",
        "If your PF was cut on ₹15,000 although you earn more, your share went up from ₹1,800 to as much as ₹3,000 a month. Your in-hand pay fell by the difference, and the employer pays the same amount again. People who paid on higher wages before don't have to come down to the ceiling.",
      ],
    },
    {
      heading: "What the balance can become",
      paragraphs: [
        "These figures start at zero, without raises, at 8.25% interest for 25 years.",
      ],
      table: {
        caption: "PF balance after 25 years",
        head: ["Basic pay and choice", "Into PF each month", "Balance"],
        rows: [
          ["₹25,000, in the pension scheme", "₹3,917", "₹36,99,098"],
          ["₹25,000 with 10% extra (VPF)", "₹6,417", "₹60,60,046"],
          ["₹60,000, PF on ₹25,000, no pension", "₹6,000", "₹56,66,241"],
          [
            "₹60,000, PF on all of it, in the pension scheme",
            "₹12,317",
            "₹1,16,31,840",
          ],
        ],
      },
    },
    {
      heading: "How interest is added",
      paragraphs: [
        "EPFO counts interest on the balance at the start of every month and adds it once a year. A contribution starts to earn in the month after it is paid in. The rate for 2025-26 is 8.25%. It is declared anew each year, so a plan over decades is an estimate. Try 7.5% to see a more careful one.",
      ],
      formula: ["Interest for a month = opening balance × yearly rate ÷ 12"],
    },
    {
      heading: "When the interest is taxed",
      paragraphs: [
        "PF interest is free of tax up to a point. If your own contributions, including VPF, pass ₹2,50,000 in a year, the interest on the part above that is added to your income each year. That limit is reached at about ₹20,833 a month. Your employer's share doesn't count towards it.",
      ],
    },
    {
      heading: "The pension is separate",
      paragraphs: [
        "Money that goes to EPS doesn't add to your balance. After at least ten years of service it pays a monthly pension from the age of 58, based on your average pensionable pay over the last 60 months. The higher ceiling of ₹25,000 counts only for service since 17 September 2026. Earlier years keep the ceiling of their time.",
      ],
      formula: ["Monthly pension = pensionable salary × years of service ÷ 70"],
    },
  ],
  useCases: [
    "Understanding why your PF cut went up in September 2026.",
    "Deciding between PF on the ceiling and PF on your full basic pay.",
    "Seeing what an extra 5% or 10% does over your career.",
    "Checking the lines of a PF passbook.",
  ],
  faq: [
    {
      question: "What is the EPF interest rate now?",
      answer:
        "8.25% for 2025-26, the latest year declared. The rate for 2026-27 usually follows near the end of the financial year. You can type any rate you like above.",
    },
    {
      question: "Why does my passbook show less from my employer than from me?",
      answer:
        "Because 8.33% of your wages, up to ₹2,083 a month, goes to the pension scheme first. The passbook lists it in a separate column.",
    },
    {
      question: "Can I put in more than 12%?",
      answer:
        "Yes. It is called a voluntary contribution, or VPF. It earns the same interest. Your employer doesn't have to match it. Ask payroll when you can start or change it.",
    },
    {
      question: "I earn more than ₹25,000. Must I be in PF?",
      answer:
        "If your PF wages were above the ceiling when you joined your first job and you never became a member, it is a choice that needs your employer's agreement. Existing members stay in.",
    },
    {
      question: "How much can I withdraw before I retire?",
      answer:
        "EPFO's answers of September 2026 speak of up to 75% of the eligible balance, with 25% kept as a minimum. Conditions apply, so check the EPFO portal before you plan with it.",
    },
  ],
});
