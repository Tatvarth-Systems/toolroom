import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the home price and your down payment, as a percentage or in dollars.",
    "Add the interest rate and the length of the loan.",
    "Fill in property tax and home insurance for a year, and the HOA fee if there is one.",
    "With less than 20% down, enter the PMI rate your lender quotes.",
    "Read the full monthly payment, then try an extra payment to see what it saves.",
  ],
  sections: [
    {
      heading: "The payment is more than the loan",
      paragraphs: [
        "Ads show principal and interest. What leaves your account also includes property tax, home insurance and often mortgage insurance. Lenders call the first four PITI, and usually collect the tax and insurance with the payment and hold them in escrow.",
        "Take a $400,000 home with 10% down and a 30-year loan at 7%. Principal and interest are $2,395.09. With $4,400 a year in property tax, $2,400 in insurance and PMI at 0.6%, the real figure is $3,141.76. That is $747 more every month.",
      ],
      formula: [
        "Payment = Loan × r ÷ (1 − (1 + r)^−n)",
        "r = yearly rate ÷ 12, n = number of months",
      ],
    },
    {
      heading: "When PMI goes away",
      paragraphs: [
        "Private mortgage insurance protects the lender, not you. A conventional loan usually needs it when you put down less than 20%. You can ask in writing to have it removed once the balance is 80% of the home's original value, if you are up to date and there is no second mortgage. The lender must end it by itself at 78%, or halfway through the loan if that comes first.",
        "Asking pays off. In the example, PMI is $180 a month. If you ask at 80%, it ends after 101 payments. If you wait for 78%, it takes 115, and those 14 months cost $2,520. FHA loans have their own insurance with other rules.",
      ],
    },
    {
      heading: "What an extra $200 a month does",
      paragraphs: [
        "Extra money goes straight to the balance, so you stop paying interest on it for the rest of the loan. On the same loan, $200 more each month saves $123,091 in interest and ends it 6 years and 3 months early. Tell the servicer that the extra is for principal, or it may be held for the next payment.",
      ],
      table: {
        caption: "$360,000 loan over 30 years",
        head: ["Rate", "Principal and interest", "Total interest"],
        rows: [
          ["6%", "$2,158.38", "$417,017"],
          ["6.5%", "$2,275.44", "$459,160"],
          ["7%", "$2,395.09", "$502,232"],
          ["7.5%", "$2,517.17", "$546,182"],
          ["8%", "$2,641.55", "$590,959"],
        ],
      },
    },
    {
      heading: "15 or 30 years?",
      paragraphs: [
        "At the same 7%, a 15-year loan costs $3,235.78 a month in principal and interest instead of $2,395.09, but the total interest falls from $502,232 to $222,441. Rates on 15-year loans are usually lower too. In the last week before this page was checked, Freddie Mac put the average at 6.59% for 15 years and 7.21% for 30 (December 24, 2026).",
        "A middle way is to take 30 years and pay extra when you can. You keep the smaller payment for a bad month. For a loan you already have, the [loan prepayment calculator](/tools/loan-prepayment-calculator) starts from today's balance.",
      ],
    },
  ],
  useCases: [
    "Checking what a listing would really cost each month.",
    "Comparing 5%, 10% and 20% down.",
    "Choosing between a 15-year and a 30-year loan.",
    "Finding the month to ask the lender to drop PMI.",
    "Seeing what a tax refund or a raise could take off the loan.",
  ],
  faq: [
    {
      question: "Where do I find the property tax?",
      answer:
        "On the listing, or on the county assessor's website. Look at the rate too. In many places the tax is worked out again after a sale, so last year's bill can be too low for you.",
    },
    {
      question: "Should I use the rate or the APR?",
      answer:
        "Use the interest rate. The APR adds fees and points to help you compare offers, but your payment is based on the rate.",
    },
    {
      question: "Will my payment stay the same for 30 years?",
      answer:
        "On a fixed-rate loan, principal and interest do. Property tax and insurance change, usually upwards, so the total moves a little most years. An adjustable-rate loan can change much more.",
    },
    {
      question: "Do extra payments end PMI sooner?",
      answer:
        "Yes, if you ask. Your request can use the real balance, so paying extra brings the 80% mark closer. The automatic end at 78% follows the original schedule instead.",
    },
    {
      question: "How much house can I afford?",
      answer:
        "Change the price until the total, not only the loan part, fits your budget. Leave room for repairs and utilities, which no lender counts. Then ask a lender for a preapproval, since your income and debts decide the limit.",
    },
    {
      question: "Are my figures sent to lenders?",
      answer:
        "No. The sums run in your browser. Nobody receives your figures, so nobody will call you about a loan.",
    },
  ],
});
