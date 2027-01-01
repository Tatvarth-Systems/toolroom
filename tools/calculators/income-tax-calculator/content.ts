import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your salary for the year and any other income, such as bank interest.",
    "Pick your age. It changes the slabs of the old regime only.",
    "Fill in the deductions you can prove. They count in the old regime.",
    "Compare the two totals, then open the steps below to see each slab.",
  ],
  sections: [
    {
      heading: "Slabs for tax year 2026-27",
      paragraphs: [
        "The Income-tax Act, 2025 replaced the 1961 Act on 1 April 2026. Section numbers changed, but Budget 2026 left the slabs as they were. The new regime applies to everyone who doesn't choose the old one.",
      ],
      table: {
        caption: "New regime, all ages",
        head: ["Taxable income", "Rate"],
        rows: [
          ["Up to ₹4 lakh", "Nil"],
          ["₹4 lakh to ₹8 lakh", "5%"],
          ["₹8 lakh to ₹12 lakh", "10%"],
          ["₹12 lakh to ₹16 lakh", "15%"],
          ["₹16 lakh to ₹20 lakh", "20%"],
          ["₹20 lakh to ₹24 lakh", "25%"],
          ["Above ₹24 lakh", "30%"],
        ],
      },
    },
    {
      heading: "Why ₹12.75 lakh of salary can be tax-free",
      paragraphs: [
        "A salaried person first takes off a standard deduction of ₹75,000 in the new regime. If what is left is ₹12 lakh or less, a rebate of up to ₹60,000 cancels the tax. So a salary of ₹12,75,000 pays nothing.",
        "Just above that line a relief applies: the tax before cess can't be more than the income above ₹12 lakh. On ₹12,10,000 of taxable income the slabs give ₹61,500, but you pay ₹10,000 and 4% cess, which is ₹10,400.",
      ],
    },
    {
      heading: "When the old regime wins",
      paragraphs: [
        "The old regime taxes more of your income but allows many deductions. What matters is how large they are together. The table shows the total you need, besides the standard deduction of ₹50,000, before the old regime costs no more than the new.",
        "Above ₹50 lakh the surcharge moves the figure, up or down. Few people reach these sums without both a home loan or a high rent and full savings under section 123. The calculator works out your own figure.",
      ],
      table: {
        caption: "Deductions the old regime needs, age below 60",
        head: ["Salary", "Tax in new regime", "Deductions needed"],
        rows: [
          ["₹13 lakh", "₹26,000", "₹6,87,500"],
          ["₹15 lakh", "₹97,500", "₹5,43,800"],
          ["₹20 lakh", "₹1,92,400", "₹7,08,400"],
          ["₹25 lakh to ₹50 lakh", "₹3,19,800 at ₹25 lakh", "₹8,00,000"],
        ],
      },
    },
    {
      heading: "New section numbers for old deductions",
      paragraphs: [
        "Employers and tax forms now use the numbers of the 2025 Act. The limits are the ones you know.",
      ],
      table: {
        caption: "Old and new section numbers",
        head: ["Deduction", "1961 Act", "2025 Act"],
        rows: [
          ["PF, PPF, ELSS, life insurance", "80C", "123"],
          ["Your own and your employer's NPS", "80CCD", "124"],
          ["Health insurance", "80D", "126"],
          ["Savings interest", "80TTA, 80TTB", "153"],
          ["Rebate", "87A", "156"],
          ["New regime", "115BAC", "202"],
        ],
      },
    },
    {
      heading: "What this calculator leaves out",
      paragraphs: [
        "It covers a person living in India whose income is taxed at the slab rates: salary, pension, interest, rent. Gains on shares, mutual funds or property, lottery wins and crypto have their own rates, and the rebate works differently there. It also doesn't handle business losses or arrears.",
        "An employer's NPS share is allowed up to 14% of basic pay and dearness allowance in the new regime. The old regime uses 10%, or 14% for government staff, and this page uses 10%. Rates were last checked on 30 December 2026. The next Budget can change them for the year after.",
      ],
    },
  ],
  useCases: [
    "Telling your employer in April which regime to use for TDS.",
    "Checking in January if more savings would still change anything.",
    "Seeing what a raise or a bonus adds to the tax.",
    "Comparing your own sum with the TDS on your payslip.",
  ],
  faq: [
    {
      question: "Which tax regime is better for me?",
      answer:
        "The new one for most salaries, because its slabs are wider. The old one can win if you claim large amounts for rent, a home loan and savings. Enter your figures and the page tells you the total of deductions you would need.",
    },
    {
      question: "Can I change the regime when I file my return?",
      answer:
        "If you have no business or professional income, yes. You choose each year in the return you file by the due date, whatever you told your employer. With business income, you can go back to the new regime only once.",
    },
    {
      question: "Is the 80C deduction available in the new regime?",
      answer:
        "No. PF, PPF, ELSS, life insurance, health insurance, HRA and interest on the home you live in don't count there. The standard deduction and your employer's NPS share still do.",
    },
    {
      question: "How is surcharge added?",
      answer:
        "Above ₹50 lakh of income, 10% is added to the tax, then 15% above ₹1 crore and 25% above ₹2 crore. The old regime has 37% above ₹5 crore. A relief keeps a small step over a limit from costing more than the extra income.",
    },
    {
      question: "Why is my employer's TDS different?",
      answer:
        "Payroll spreads the tax over the months left in the year and uses the proofs it has. A bonus, a job change or late proofs move the monthly figure. The total for the year should come close to this one.",
    },
  ],
});
