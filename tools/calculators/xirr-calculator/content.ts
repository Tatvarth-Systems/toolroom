import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Write one payment on each line: the date, then the amount. Or paste two columns from Excel.",
    "Put a minus before money you took out.",
    "Enter what the investment is worth and the day of that value.",
    "Compare the list below with your own to be sure every date was read correctly.",
  ],
  sections: [
    {
      heading: "Why the plain gain misleads",
      paragraphs: [
        "Say you invest ₹10,000 on the 1st of each month in 2025 and have ₹1,27,000 on 1 January 2026. The gain is ₹7,000 on ₹1,20,000, or 5.8%. But only the first payment was invested for the whole year. The last one had a month. XIRR takes this into account and gives 10.9% a year.",
        "It works the same way for shares bought over years, a plot paid in parts, or a policy with yearly premiums.",
      ],
    },
    {
      heading: "XIRR, CAGR and absolute return",
      paragraphs: [
        "Use the figure that fits the question. For one payment and one value at the end, XIRR and CAGR agree.",
      ],
      table: {
        caption: "Which figure to use",
        head: ["Figure", "Good for", "Example"],
        rows: [
          [
            "Absolute return",
            "Less than a year",
            "₹1,20,000 to ₹1,27,000 is 5.8%",
          ],
          [
            "CAGR",
            "One payment, one value",
            "₹1,00,000 to ₹1,50,000 in 3 years is 14.5%",
          ],
          [
            "XIRR",
            "Several payments on any dates",
            "The SIP above is 10.9% a year",
          ],
        ],
      },
    },
    {
      heading: "What the number means",
      paragraphs: [
        "XIRR is the yearly rate at which every payment would have to grow to give exactly what you have. It is found by trying rates until both sides agree. Years are counted as 365 days, as Excel and Google Sheets do, so the answers match.",
      ],
      formula: [
        "Sum of each amount ÷ (1 + rate) ^ (days since the first payment ÷ 365) = 0",
      ],
    },
    {
      heading: "If you are used to Excel",
      paragraphs: [
        "In a sheet, money you pay in is written with a minus and money you receive with a plus. Here it is the other way round, because most people list what they invested. If you paste a list made for Excel, tick the box under the text and nothing has to be retyped. The current value goes into its own field, not into the list.",
      ],
    },
    {
      heading: "When there is more than one answer",
      paragraphs: [
        "If money goes in, comes out and goes in again, several rates can solve the same sum. Spreadsheets then return whichever they meet first. This page picks the one closest to zero and tells you when another one fits. In that case look at the gain in rupees too. If no rate fits at all, a sign is usually wrong.",
      ],
    },
  ],
  useCases: [
    "Checking the return your fund app shows for a SIP.",
    "Comparing a property with a deposit over the same years.",
    "Finding the real return of an insurance policy with yearly premiums.",
    "Working out how a portfolio did after many buys and sells.",
  ],
  faq: [
    {
      question: "What is a good XIRR?",
      answer:
        "Compare it with what the same money would have earned elsewhere over the same time, such as a deposit or an index fund. A share fund should beat a deposit over many years. Over one year, it says little.",
    },
    {
      question: "Why is my XIRR very high or very low?",
      answer:
        "Usually the time is short. A gain of 3% in one month becomes more than 40% a year. Wrong signs and dates with month and day swapped are the other common reasons.",
    },
    {
      question: "Why does my fund app show another number?",
      answer:
        "The app may use another day for the value, leave out units you have sold, or count stamp duty. Use the same dates and amounts as the app and both should agree closely.",
    },
    {
      question: "Can I add dividends?",
      answer:
        "Yes. A dividend paid to your bank is money that came back, so give it its own line with a minus. If it was reinvested, leave it out, because it is already in the value.",
    },
    {
      question: "Which date formats work?",
      answer:
        "05/04/2024, 5-4-2024, 5 Apr 2024 and 2024-04-05. Dates with slashes are read as day, month, year. The list below the result shows how each one was understood.",
    },
  ],
});
