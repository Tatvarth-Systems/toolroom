import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter what the investment was worth at the start and at the end.",
    "Enter how long you held it, in years or months.",
    "Add any income, such as rent or dividends, and any costs, to get your true return.",
    "Switch to Find end value or Find time to look ahead at a steady rate.",
  ],
  sections: [
    {
      heading: "ROI tells you how much, CAGR tells you how fast",
      paragraphs: [
        "₹1,00,000 that becomes ₹2,50,000 has an ROI of 150%. That sounds the same whether it took 3 years or 20. CAGR, the compound annual growth rate, adds time. Over 7 years the growth works out to 13.99% a year.",
        "Dividing 150% by 7 gives 21.43%, which is wrong. It ignores compounding. At 21.43% a year for 7 years you would have ₹3,89,000, not ₹2,50,000.",
      ],
      formula: [
        "ROI = (End − Start) ÷ Start × 100",
        "CAGR = ((End ÷ Start)^(1 ÷ Years) − 1) × 100",
      ],
    },
    {
      heading: "Count the costs and the income",
      paragraphs: [
        "People often remember the buying and selling price and forget the rest. A flat bought for ₹40 lakh and sold for ₹65 lakh after 6 years looks like 8.43% a year. Say you also spent ₹3.5 lakh on registration and repairs and collected ₹9 lakh in rent. Then you put in ₹43.5 lakh and got back ₹74 lakh, which is 9.26% a year.",
        "This treats all costs as paid on day one and all income as received at the end. For cash flows spread over many dates, a spreadsheet's XIRR function is more exact.",
      ],
    },
    {
      heading: "How long until it doubles?",
      paragraphs: [
        "Growth rates are easier to feel as doubling times. A quick estimate is 72 divided by the rate. The Find time option gives the exact figure for any target. At 12%, turning ₹1 lakh into ₹10 lakh takes 20.3 years.",
      ],
      table: {
        caption: "Yearly growth needed",
        head: ["Money grows", "In 5 years", "In 10 years"],
        rows: [
          ["2 times", "14.87%", "7.18%"],
          ["3 times", "24.57%", "11.61%"],
          ["5 times", "37.97%", "17.46%"],
          ["10 times", "58.49%", "25.89%"],
        ],
      },
    },
    {
      heading: "What CAGR hides",
      paragraphs: [
        "CAGR draws a smooth line between two points. It says nothing about the falls in between. Two funds can both show 12% while one of them halved along the way. The dates matter as well: measuring from the bottom of a crash makes almost anything look good. Check more than one period.",
        "CAGR also suits a single amount only. It gives a wrong answer for a SIP, where the money goes in over time. For that, use the [SIP calculator](/tools/sip-calculator).",
      ],
    },
  ],
  useCases: [
    "Comparing a flat, a fund and gold held for different lengths of time.",
    "Working out the yearly growth of sales or users.",
    "Checking the return claimed in an investment pitch.",
    "Setting a growth target for a business plan.",
  ],
  faq: [
    {
      question: "What is a good CAGR?",
      answer:
        "Compare it with a safe deposit and with inflation over the same years. If it doesn't beat both, the extra risk wasn't rewarded.",
    },
    {
      question: "Can CAGR be negative?",
      answer: "Yes. If ₹100 falls to ₹75 over 2 years, the CAGR is −13.4%.",
    },
    {
      question: "What is the difference between CAGR and ROI?",
      answer:
        "ROI is the total gain as a percentage. CAGR spreads that gain over the years, so you can compare investments held for different times.",
    },
    {
      question: "Should I use CAGR for less than one year?",
      answer:
        "Be careful. A 5% gain in one month works out to about 80% a year, which is unlikely to continue. ROI is the fairer figure for short periods.",
    },
    {
      question: "Can I use it for sales growth?",
      answer:
        "Yes. Enter the first and the last year's sales. From 2021 to 2026 is 5 years of growth, not 6.",
    },
  ],
});
