import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter today's loan balance, not the original loan, with the interest rate and the time left.",
    "Choose whether you will pay extra once, every month or once a year.",
    "Enter the amount and which EMI you will pay it with. 1 means your next EMI.",
    "Add the lender's prepayment charge if there is one.",
    "Compare the plans in the table and pick the one that suits you.",
  ],
  sections: [
    {
      heading: "Why a prepayment saves so much",
      paragraphs: [
        "An EMI pays the month's interest first. A prepayment skips that and goes straight to the balance, so you never pay interest on that money again for the rest of the loan.",
        "Take a balance of ₹40 lakh at 8.5% with 15 years left. The EMI is ₹39,390. Pay an extra ₹5 lakh with the next EMI and you save ₹10.41 lakh in interest and finish 39 months early.",
      ],
      formula: [
        "Interest saved = Interest without prepaying − Interest with prepaying",
      ],
    },
    {
      heading: "Keep the EMI or lower it?",
      paragraphs: [
        "After a part payment, banks usually offer two choices. Keep the same EMI and end the loan sooner, or keep the end date and pay a smaller EMI. With the ₹5 lakh above, keeping the EMI saves ₹10.41 lakh. Lowering it to ₹34,452 saves ₹3.84 lakh.",
        "The first saves more because you go on paying more each month. The second makes sense if your monthly budget is tight. Many banks lower one or the other by default, so tell them which you want, in writing.",
      ],
      table: {
        caption: "₹40 lakh at 8.5%, 15 years left",
        head: ["Extra payment", "Interest saved", "Ends sooner by"],
        rows: [
          ["₹5 lakh once, now", "₹10.41 lakh", "3 years 3 months"],
          ["₹5 lakh once, after 10 years", "₹2.13 lakh", "1 year 6 months"],
          ["₹5,000 every month", "₹6.95 lakh", "2 years 11 months"],
          ["One extra EMI a year", "₹4.61 lakh", "2 years"],
        ],
      },
    },
    {
      heading: "Early beats late",
      paragraphs: [
        "The same ₹5 lakh paid after ten years saves only ₹2.13 lakh, about a fifth as much. By then most of the interest has already been paid. If you expect a bonus, using it this year is worth more than waiting for a bigger round figure.",
      ],
    },
    {
      heading: "Prepayment charges in India",
      paragraphs: [
        "Under Reserve Bank of India rules, lenders can't charge individuals for prepaying a floating-rate loan taken for a non-business purpose. The current directions cover loans sanctioned or renewed on or after 1 January 2026. Fixed-rate loans can still carry a charge, so check your loan agreement and enter it above.",
      ],
    },
    {
      heading: "When not to prepay",
      paragraphs: [
        "Clear credit cards and personal loans first, since they cost more. Keep some months of expenses in hand, because money put into a loan is hard to get back. If your loan rate is low, compare the saving with what the money could earn after tax elsewhere. Prepaying is a sure saving, and most investments are not.",
      ],
    },
  ],
  useCases: [
    "Deciding what to do with a bonus or a maturing deposit.",
    "Checking if one extra EMI a year is worth it.",
    "Comparing a lower EMI with a shorter loan before you visit the bank.",
    "Finding out if a prepayment charge cancels the benefit.",
  ],
  faq: [
    {
      question: "Is it better to reduce the EMI or the tenure?",
      answer:
        "Reducing the tenure saves more interest. Reducing the EMI frees up money every month. The comparison table shows both for your loan.",
    },
    {
      question: "How much does one extra EMI a year save?",
      answer:
        "On ₹40 lakh at 8.5% with 15 years left, about ₹4.61 lakh, and the loan ends 2 years early.",
    },
    {
      question: "Can I prepay a home loan at any time?",
      answer:
        "Usually yes. The Reserve Bank's 2025 directions allow no lock-in for the floating-rate loans they protect. For a fixed-rate loan, look for a lock-in period or a charge in your agreement.",
    },
    {
      question: "Should I enter my original loan amount?",
      answer:
        "No. Enter the balance you owe today and the time left. Both are on your latest loan statement.",
    },
    {
      question: "Why does my bank show a slightly different saving?",
      answer:
        "Banks count interest by the day and round the EMI. The date of the prepayment within the month matters too.",
    },
  ],
});
