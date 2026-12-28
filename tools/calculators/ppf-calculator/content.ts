import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter what you pay in per year, up to ₹1,50,000.",
    "Choose when you pay: once in April, every month, or late in March.",
    "Pick 15 years, or add one to three extensions of five years.",
    "For a running account, enter today's balance. The years then count from now, so choose the number closest to what is left.",
  ],
  sections: [
    {
      heading: "What ₹1.5 lakh a year becomes",
      paragraphs: [
        "At 7.1% for 15 years, the highest yearly deposit turns ₹22,50,000 into about ₹40.7 lakh. The timing alone moves the result by ₹2.7 lakh.",
      ],
      table: {
        caption: "₹1,50,000 a year for 15 years at 7.1%",
        head: ["When you pay", "Interest", "Balance"],
        rows: [
          ["Once, by 5 April", "₹18,18,208", "₹40,68,208"],
          ["₹12,500 a month, by the 5th", "₹16,94,600", "₹39,44,600"],
          ["₹12,500 a month, after the 5th", "₹16,72,124", "₹39,22,124"],
          ["Once, late in March", "₹15,48,514", "₹37,98,514"],
        ],
      },
    },
    {
      heading: "The rule of the 5th",
      paragraphs: [
        "PPF interest is counted per month on the lowest balance between the 5th and the last day. Money that arrives on the 6th therefore earns nothing for that month. The interest is added once a year, on 31 March.",
        "If you can, pay the whole amount in the first days of April. If you pay monthly, set the transfer for the 1st, so a bank holiday doesn't push it past the 5th.",
      ],
      formula: [
        "Interest for a month = lowest balance after the 5th × yearly rate ÷ 12",
      ],
    },
    {
      heading: "After 15 years: close, wait or go on",
      paragraphs: [
        "The 15 years run from the end of the financial year in which you opened the account. Then you can take everything out, leave the money in to earn interest, or extend by five years at a time and go on paying in. To keep paying in, hand in the extension form within a year, or new deposits may earn nothing.",
      ],
      table: {
        caption: "₹1,50,000 paid each April at 7.1%",
        head: ["Total years", "You go on paying", "You stop after 15 years"],
        rows: [
          ["20", "₹66,58,287", "₹57,32,586"],
          ["25", "₹1,03,08,012", "₹80,77,890"],
          ["30", "₹1,54,50,907", "₹1,13,82,700"],
        ],
      },
    },
    {
      heading: "The rate can change",
      paragraphs: [
        "The Finance Ministry sets the PPF rate for every quarter. It has been 7.1% since April 2020, and this page was checked for October to December 2026. The new rate applies to your whole balance, not only to new deposits. So for a plan over decades, try 6.5% as well.",
      ],
    },
    {
      heading: "Two accounts don't double the limit",
      paragraphs: [
        "One person can hold one PPF account in their own name. A parent can open another for a child, but the parent's own deposits and those for the child share the limit of ₹1,50,000 a year. Husband and wife each have a limit of their own, so a couple can put in ₹3,00,000.",
      ],
    },
  ],
  useCases: [
    "Deciding between one deposit in April and twelve monthly ones.",
    "Checking the interest your bank added on 31 March.",
    "Seeing if an extension is worth more than taking the money out.",
    "Planning the tax-free part of your retirement savings.",
  ],
  faq: [
    {
      question: "How much do I have to pay in each year?",
      answer:
        "At least ₹500 to keep the account active, and at most ₹1,50,000 over all deposits in a financial year. Anything above the limit earns no interest.",
    },
    {
      question: "Is PPF interest taxable?",
      answer:
        "No. Neither the interest nor the money at the end is taxed. The deposits also count towards the ₹1.5 lakh deduction, but only if you choose the old tax regime.",
    },
    {
      question: "Can I take money out before 15 years?",
      answer:
        "Partly. A loan is possible in the early years and part of the balance later on, after about five years. The limits depend on past balances, so ask your bank or post office for your figure.",
    },
    {
      question: "Why is my passbook a few rupees different?",
      answer:
        "Banks round in their own way, and the exact day each deposit was credited matters. If the gap is larger, check whether a payment was credited after the 5th.",
    },
    {
      question: "Is PPF better than a SIP?",
      answer:
        "They do different jobs. PPF has a fixed, tax-free rate and a long lock-in. A fund can earn more or lose money. Compare the amounts with the [SIP calculator](/tools/sip-calculator), using a careful return.",
    },
  ],
});
