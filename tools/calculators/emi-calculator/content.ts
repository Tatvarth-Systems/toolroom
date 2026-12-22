import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose what to find: the EMI, the loan you can afford, or the time to clear it.",
    "Enter the loan amount, the yearly interest rate and the term.",
    "If the lender quotes a flat rate, switch to Flat rate to see what it really costs.",
    "Read the total interest, then open the schedule by year or month. You can download it as CSV.",
  ],
  sections: [
    {
      heading: "What is inside an EMI",
      paragraphs: [
        "An EMI stays the same every month, but what it pays for changes. Each month the lender charges interest on what you still owe. The rest of the EMI cuts the loan. On ₹50 lakh at 8.5% for 20 years, the EMI is ₹43,391. In the first month ₹35,417 of that is interest and only ₹7,974 repays the loan. Near the end it is almost all repayment.",
        "This is why the balance hardly seems to move in the early years, and why paying extra early saves the most.",
      ],
      formula: [
        "EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1)",
        "P = loan, r = yearly rate ÷ 12 ÷ 100, n = months",
      ],
    },
    {
      heading: "A longer term costs far more",
      paragraphs: [
        "Stretching a loan lowers the EMI, but by less and less, while the interest keeps climbing. Going from 20 to 30 years on this loan cuts the EMI by about ₹4,945 a month and adds ₹34.27 lakh of interest.",
      ],
      table: {
        caption: "₹50 lakh at 8.5%",
        head: ["Term", "EMI", "Total interest"],
        rows: [
          ["10 years", "₹61,993", "₹24,39,141"],
          ["15 years", "₹49,237", "₹38,62,656"],
          ["20 years", "₹43,391", "₹54,13,879"],
          ["25 years", "₹40,261", "₹70,78,406"],
          ["30 years", "₹38,446", "₹88,40,443"],
        ],
      },
    },
    {
      heading: "Flat rate and reducing rate are not the same",
      paragraphs: [
        "Some car, bike and personal loans are quoted at a flat rate. The interest is charged on the full amount for the whole term, even though you pay part of it back every month. ₹5 lakh at a flat 10% for 3 years has an EMI of ₹18,056. At a reducing 10% it would be ₹16,134.",
        "That flat 10% costs the same as a reducing rate of about 17.92%. Always ask which one is being quoted, and compare loans on the reducing rate.",
      ],
      formula: ["Flat EMI = (Loan + Loan × Rate × Years) ÷ Months"],
    },
    {
      heading: "Working backwards from what you can pay",
      paragraphs: [
        "It is often wiser to begin with the EMI. If ₹30,000 a month is comfortable, then at 8.5% over 20 years you can borrow about ₹34.57 lakh. Leave room for a rise in rates, because most home loans in India have a floating rate. Try the same loan at one or two points higher before you sign.",
      ],
    },
    {
      heading: "What this leaves out",
      paragraphs: [
        "Processing fees, insurance and taxes on fees are not included. Banks may also round the EMI up to the next rupee and charge interest for the days before the first EMI, so your statement can differ slightly. If you already have a loan and some spare money, use the [loan prepayment calculator](/tools/loan-prepayment-calculator).",
      ],
    },
  ],
  useCases: [
    "Comparing home loan offers before you apply.",
    "Checking the true cost of a flat-rate car or bike loan.",
    "Finding a loan size that fits your monthly budget.",
    "Seeing how much of this year's EMIs goes to interest.",
  ],
  faq: [
    {
      question: "What is the EMI on a ₹50 lakh home loan for 20 years?",
      answer:
        "At 8.5% it is ₹43,391 a month. At 8% it is ₹41,822 and at 9% it is ₹44,986.",
    },
    {
      question: "How much loan can I get for an EMI of ₹30,000?",
      answer:
        "About ₹34.57 lakh at 8.5% over 20 years. A bank will also look at your income, age and other loans, so its limit may be lower.",
    },
    {
      question: "What happens to my EMI if the interest rate rises?",
      answer:
        "On a floating-rate loan the bank raises the EMI, the number of months, or both. Enter your current balance and the months left with the new rate to see the new EMI.",
    },
    {
      question: "Is a flat rate of 10% cheaper than a reducing rate of 12%?",
      answer:
        "No. Over 3 years, a flat 10% works out to about 17.92% on a reducing balance.",
    },
    {
      question: "Can I see the interest and principal for each month?",
      answer:
        "Yes. Choose By month above the schedule, or download the CSV and open it in Excel.",
    },
  ],
});
