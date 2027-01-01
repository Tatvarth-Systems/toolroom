import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the value that the clause counts damages on.",
    "Choose the due date and the day the work was finished.",
    "Enter the days for which the contractor isn't to blame.",
    "Copy the weekly rate and the cap from the contract.",
    "Choose how a part of a week counts, and read the amount.",
  ],
  sections: [
    {
      heading: "Thirty-seven days late, but whose days?",
      paragraphs: [
        "The station building was due on 15 October and handed over on 21 November. That is 37 days. For 14 of them the contractor waited for a drawing from your own office, and the competent authority has agreed. So 23 days are left. How much do they cost?",
        "On a contract of ₹50,00,000 at 0.5% a week, the answer hangs on five words, “per week or part thereof”. With them, 23 days are four weeks. By the day they are 3.29 weeks.",
      ],
      table: {
        caption: "23 days late on ₹50,00,000 at 0.5% a week",
        head: ["A part of a week counts", "Weeks", "Damages"],
        rows: [
          ["As a whole week", "4", "₹1,00,000"],
          ["By the day", "3.29", "₹82,142.86"],
          ["Not at all", "3", "₹75,000"],
        ],
      },
    },
    {
      heading: "The sum",
      paragraphs: [
        "With 0.5% a week and a cap of 5%, ten weeks fill the cap. From then on the contractor pays nothing more for each week, and you lose the pressure that the clause gives. The page shows the date, so that you can act before it.",
      ],
      formula: [
        "Weeks = Days charged ÷ 7",
        "Damages = Value × Rate × Weeks, never more than Value × Cap",
      ],
    },
    {
      heading: "Which rate and which cap?",
      paragraphs: [
        "Your contract decides. Many people quote 10% as the rule. The Manual for Procurement of Works of the Ministry of Finance, second edition of 2025, says something else: 0.5% a week, at most 5% of the contract value. For repair works up to ₹20 lakh the rate is 1% a week.",
        "The 10% is meant for inordinate delay, which the manual sees when the contractor's own delay passes a quarter of the time allowed. In a contract of 12 months that is more than three months. The value there includes variations, taxes and duties. PSUs have their own manuals and may differ. The manual for goods has the same percentages, but it takes them on the price of the delayed goods and counts part of a week as a whole one.",
      ],
    },
    {
      heading: "Damages are not a fine",
      paragraphs: [
        "The sum is agreed beforehand to stand for the loss that a delay causes. Under the Contract Act, a court can award less if it finds the amount unreasonable. Three things help: the delay is set out day by day, the extension of time was granted with the right to damages reserved, and the reasons are on file. If part of the work was in use before the date, some contracts count only the unfinished part.",
        "Take the result into the [contractor bill calculator](/tools/contractor-bill-calculator) as a deduction.",
      ],
    },
  ],
  useCases: [
    "Engineers-in-charge who close a delayed contract.",
    "Purchase officers with a late delivery.",
    "Contractors who check a deduction in their bill.",
    "Teams that weigh an extension of time.",
  ],
  faq: [
    {
      question: "Is GST added to liquidated damages?",
      answer:
        "The tax department's Circular 178 of 2022 treats genuine compensation for a breach as no supply, so no GST is added. The works manual has damages shown as a deduction on the invoice. Ask your finance office for the entry.",
    },
    {
      question: "Are Sundays and holidays counted?",
      answer:
        "Yes, as a rule. A delay runs in calendar days unless the contract speaks of working days. For those, count the days with the working days calculator, and work out the damages from that number.",
    },
    {
      question: "What if the work was never finished?",
      answer:
        "Damages for delay belong to late work, not to work that was never done. After a termination, other clauses apply, such as risk and cost.",
    },
    {
      question: "Is the due date itself a day of delay?",
      answer:
        "No. Work finished on the due date is on time. The day after is day one.",
    },
    {
      question: "Can damages be waived?",
      answer:
        "Only by the authority named in your delegation of powers, and with reasons on record. If the client caused part of the delay, that part shouldn't be charged at all.",
    },
  ],
});
