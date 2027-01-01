import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Say if you work for the government, because the pension share differs.",
    "Enter your age, when you want to stop, and the amount going in each month.",
    "Set a return you think is fair, then try one that is 2% lower.",
    "Choose how much of the savings buys the pension and compare the results.",
  ],
  sections: [
    {
      heading: "What changed at the end of 2025",
      paragraphs: [
        "For a long time, at least 40% of the savings had to buy a pension at 60. For subscribers outside government this fell to 20% in December 2025, so up to 80% can be taken as money. If you joined on your own, that exit is now open after 15 years or at 60, whichever comes first. Government employees stay at 40%. You can also stay invested up to the age of 85.",
        "The rules are from the pension regulator PFRDA and the NPS Trust, checked on 30 December 2026. In the middle band you can also use the usual split. People who joined after 60 may take everything up to ₹12 lakh.",
      ],
      table: {
        caption: "Normal exit, if you joined before 60",
        head: ["Your savings", "Outside government"],
        rows: [
          ["Up to ₹8 lakh", "All of it as money, if you wish"],
          [
            "₹8 lakh to ₹12 lakh",
            "₹6 lakh as money and the rest over 6 years or as a pension, or up to 80% as money",
          ],
          ["Above ₹12 lakh", "Up to 80% as money, the rest buys a pension"],
        ],
      },
    },
    {
      heading: "80% as money, but 60% free of tax",
      paragraphs: [
        "The Income-tax Act, 2025 frees a lump sum from tax only up to 60% of the total savings. Take 80%, and the 20% in between is added to your income in that year. Many pages leave this out.",
        "The example is ₹5,000 a month from the age of 30, raised by 5% a year, at 9% return. By 60 that is ₹39.9 lakh paid in and ₹1,49,70,620 saved. The pension assumes 6% a year.",
      ],
      table: {
        caption: "What the choice does to ₹1,49,70,620",
        head: [
          "Buys a pension",
          "Lump sum",
          "Part that is taxed",
          "Pension per month",
        ],
        rows: [
          ["20%", "₹1,19,76,496", "₹29,94,124", "₹14,971"],
          ["40%", "₹89,82,372", "None", "₹29,941"],
          ["100%", "None", "None", "₹74,853"],
        ],
      },
    },
    {
      heading: "How the pension is worked out",
      paragraphs: [
        "You buy the pension from an insurance company with part of your savings. The rate depends on your age, on interest rates that day, and on what you choose: a pension for life only, one that goes on for your spouse, or one that returns the money to your family. Extra promises lower the rate.",
      ],
      formula: ["Monthly pension = money used × yearly pension rate ÷ 12"],
    },
    {
      heading: "Think in today's prices",
      paragraphs: [
        "₹29,941 a month sounds good, but it is money of 30 years from now. At 6% inflation it buys what about ₹5,200 buys today. Use the [inflation calculator](/tools/inflation-calculator) on your own result. It is the best reason to raise your payment every year.",
      ],
    },
  ],
  useCases: [
    "Choosing between a larger lump sum and a larger pension.",
    "Seeing what a yearly raise of the payment does over 30 years.",
    "Checking what your employer's NPS share adds by retirement.",
    "Finding out how many more years of work the pension needs.",
  ],
  faq: [
    {
      question: "What return should I enter?",
      answer:
        "Nobody knows it in advance. NPS mixes shares, company bonds and government bonds, so the result depends on your mix. Many people plan with 8% to 10%. Run it again with a lower figure and see if the plan still works.",
    },
    {
      question: "Is the NPS pension taxed?",
      answer:
        "Yes. The money used to buy the pension isn't taxed at that moment, but the pension you receive is income in the year you get it.",
    },
    {
      question: "What if I leave before 60?",
      answer:
        "If you joined on your own and have been in NPS for 15 years, you can leave under the normal rules at any age. Some schemes ask for longer. An exit before that is stricter: 80% has to buy a pension, unless the savings are ₹5 lakh or less. In a company's NPS, the normal exit comes with retirement.",
    },
    {
      question: "Can I claim NPS in the new tax regime?",
      answer:
        "Only what your employer pays in for you, up to 14% of basic pay and, if your terms count it, dearness allowance. Your own payments bring a deduction in the old regime only.",
    },
  ],
});
