import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Say whether you are leaving or still in service.",
    "Enter basic pay and the IDA rate.",
    "Enter your earned leave and, if it is paid out, half-pay leave.",
    "Add completed years and any tax-free leave pay used before.",
    "Read the amount, the tax-free part and the four limits.",
  ],
  sections: [
    {
      heading: "Three months before the last day",
      paragraphs: [
        "The retirement letter has come, and with it a form: 270 days of earned leave, 120 days of half-pay leave. What will it bring? And how much will the tax office want?",
        "Take a basic pay of ₹1,80,000 with 59.1% IDA. A month is worth ₹2,86,380 and a day ₹9,546. The 270 days bring ₹25,77,420. Another 30 days of half-pay leave fill the limit of 300 and add ₹1,43,190. Of the total of ₹27,20,610, ₹25,00,000 is free of tax.",
      ],
    },
    {
      heading: "What is paid",
      paragraphs: [
        "The Department of Public Enterprises told PSUs in 2017 to pay for no more than 300 days at retirement and to count a month as 30 days. Pay here means basic pay and IDA, without house rent or perks. Many companies let half-pay leave fill the gap up to 300 days, at half the pay. Yours may not, so read its leave rules.",
        "Private firms set their own limits. Change the number of days if yours differs.",
      ],
      formula: [
        "A day's pay = (Basic pay + IDA) ÷ 30",
        "Payment = Days, up to the limit × A day's pay",
      ],
    },
    {
      heading: "What is free of tax",
      paragraphs: [
        "Staff of PSUs are not government employees for this rule, although many expect it. For them, section 19 of the Income-tax Act, 2025 frees the lowest of four amounts. Until March 2026 the same rule stood in section 10(10AA) of the old Act.",
        "The limit of ₹25 lakh has been in force since April 2023 and holds for your whole working life. What an earlier employer paid tax-free uses it up.",
      ],
      table: {
        caption: "The four limits in the example",
        head: ["Limit", "Amount"],
        rows: [
          [
            "Earned leave, up to 30 days for each year of service",
            "₹25,77,420",
          ],
          ["Ten months of average pay", "₹28,63,800"],
          ["The limit set by the government", "₹25,00,000"],
          ["Paid for earned leave", "₹25,77,420"],
        ],
      },
    },
    {
      heading: "Points that change the result",
      paragraphs: [
        "The rule uses the average pay of the last ten months. Your pay today is a little higher if IDA or an increment came in between. For an exact figure, enter the average. Leave paid out while you are in service is taxed in full, so days saved for the end are worth more after tax, up to the limits.",
        "The law speaks of earned leave. The page therefore treats the half-pay part as taxed. Your accounts office may see it differently. The rest of the sum paid on leaving is covered by the [gratuity calculator](/tools/gratuity-calculator).",
      ],
    },
  ],
  useCases: [
    "PSU staff who plan their retirement.",
    "Employees who resign and check the final settlement.",
    "Payroll officers who work out tax at source.",
    "Families who settle the dues of a colleague.",
  ],
  faq: [
    {
      question: "Do I get the tax-free part when I resign?",
      answer:
        "The law says retirement, whether on superannuation or otherwise, and resignation is commonly treated as covered. Ask the payroll office how it handles your case.",
    },
    {
      question: "Is it tax-free in the new tax regime too?",
      answer:
        "Yes. This relief is available in both regimes, unlike many others.",
    },
    {
      question: "Why isn't sick leave counted?",
      answer:
        "PSUs can't pay out sick leave. Casual and restricted leave lapse at the end of the year. Only earned leave and, by company rule, half-pay leave are paid.",
    },
    {
      question: "Is provident fund deducted from it?",
      answer:
        "As a rule, no. It is a payment for leave not taken and not pay for the month. Look at your settlement sheet to be sure.",
    },
    {
      question: "What do central government employees pay?",
      answer:
        "No tax on earned leave paid at retirement, with no upper limit. That applies to staff of the Central and State Governments, not to PSUs.",
    },
  ],
});
