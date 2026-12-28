import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose what you want to know: how long the money lasts, or how much you can take.",
    "Enter the savings and either the monthly amount or the number of years.",
    "Set a careful return and the yearly raise that keeps up with prices.",
    "Read the line about a bad first year before you decide.",
  ],
  sections: [
    {
      heading: "The yearly raise decides everything",
      paragraphs: [
        "At 8% a year, ₹50 lakh pays ₹30,000 a month for good, as long as the amount never changes. But ₹30,000 won't buy the same groceries in ten years. Raise it by 6% a year and the money is gone after about 17 years.",
      ],
      table: {
        caption: "How long ₹50,00,000 lasts at 8%",
        head: ["First monthly amount", "Never raised", "Raised by 6% a year"],
        rows: [
          ["₹25,000", "Over 60 years", "21 years 6 months"],
          ["₹30,000", "Over 60 years", "17 years 2 months"],
          ["₹40,000", "22 years 6 months", "12 years 3 months"],
        ],
      },
    },
    {
      heading: "How much can you take?",
      paragraphs: [
        "The other way round: choose how many years the money has to last. Plan for a long life, not an average one, because running out at 85 is worse than leaving something behind.",
      ],
      table: {
        caption: "Monthly amount from ₹50,00,000 at 8%",
        head: [
          "It should last",
          "Same amount always",
          "First year, then 6% more each year",
        ],
        rows: [
          ["15 years", "₹47,783", "₹33,553"],
          ["20 years", "₹41,822", "₹26,463"],
          ["25 years", "₹38,591", "₹22,242"],
          ["30 years", "₹36,688", "₹19,454"],
        ],
      },
    },
    {
      heading: "Why a bad start hurts most",
      paragraphs: [
        "The calculator uses the same return every year, but markets don't. If prices fall early, you sell more units to get the same money, and those units aren't there when prices recover. With ₹30,000 a month and a 6% raise, a 20% fall in the first year shortens the plan from 17 years 2 months to 12 years 3 months.",
        "A common answer is to keep two or three years of withdrawals in a deposit or a liquid fund and to skip the raise after a bad year.",
      ],
    },
    {
      heading: "Living on the growth alone",
      paragraphs: [
        "If you never want to touch the savings themselves, take out less than they grow, and leave the part that prices eat up. With an 8% return and 6% inflation only about 2% a year is really free to spend. On ₹50 lakh that is a little over ₹8,000 a month, raised every year. It explains why an income that feels small at first is often the honest one.",
      ],
    },
    {
      heading: "How it is worked out",
      paragraphs: [
        "Growth is added for the month and the withdrawal is taken at its end. The yearly raise starts with the thirteenth withdrawal. Tax and exit loads are left out.",
      ],
      formula: [
        "Balance = last balance × (1 + yearly return ÷ 12) − withdrawal",
      ],
    },
  ],
  useCases: [
    "Turning retirement savings into a monthly income.",
    "Checking if a parent's savings cover their monthly costs.",
    "Finding how much to save before you can stop working.",
    "Comparing a withdrawal plan with the interest of a deposit.",
  ],
  faq: [
    {
      question: "Is an SWP the same as a dividend?",
      answer:
        "No. In an SWP you sell some units of your fund each month and decide the amount. A dividend is paid when the fund decides, and it is taxed fully as income.",
    },
    {
      question: "How is an SWP taxed?",
      answer:
        "Each withdrawal is a sale. Only the gain inside it is taxed, not your own money coming back. The rate depends on the kind of fund and how long you held the units, so ask your adviser for your case.",
    },
    {
      question: "What is a safe amount to take out?",
      answer:
        "A well-known rule from the US starts at 4% of the savings in the first year and raises it with prices. Indian returns and prices differ, so take it as a starting point. On ₹50 lakh that is about ₹16,700 a month.",
    },
    {
      question: "What return should I use?",
      answer:
        "Use one that fits what you hold after you retire, which is usually calmer than before. For a mix of shares and bonds many people plan with 7% to 9%. A lower figure gives a safer plan.",
    },
  ],
});
