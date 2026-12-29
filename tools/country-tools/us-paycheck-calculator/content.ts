import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the tax year, then salary or hourly, and enter your pay.",
    "Pick how often you are paid and your filing status from Form W-4.",
    "Enter your state's income tax rate, if it has one.",
    "Add what comes out of each paycheck, such as a 401(k) or health insurance.",
    "Read your take-home pay, with every deduction on its own line.",
  ],
  sections: [
    {
      heading: "What comes out of a US paycheck",
      paragraphs: [
        "Three federal amounts come out of almost every paycheck. Social Security takes 6.2% and Medicare 1.45%, from the first dollar. Federal income tax depends on your pay for the whole year, your filing status and your Form W-4. Your state and city may take their own share.",
        "Say you earn $65,000 a year, are single and are paid every two weeks. Each paycheck is $2,500 before tax. In 2027, $213.54 goes to federal income tax, $155.00 to Social Security and $36.25 to Medicare. You take home $2,095.21, before state tax and any benefits.",
      ],
      table: {
        caption:
          "Take-home pay in 2027, paid every two weeks, before state tax and benefits",
        head: ["Salary", "Single", "Married filing jointly"],
        rows: [
          ["$40,000", "$1,322.62", "$1,394.62"],
          ["$50,000", "$1,631.65", "$1,711.35"],
          ["$65,000", "$2,095.21", "$2,181.67"],
          ["$80,000", "$2,515.02", "$2,645.23"],
          ["$100,000", "$3,056.17", "$3,263.31"],
          ["$150,000", "$4,390.38", "$4,759.46"],
        ],
      },
    },
    {
      heading: "How federal withholding is worked out",
      paragraphs: [
        "Your employer multiplies the paycheck by the number of paydays, takes off the standard deduction, and runs the rest through the tax brackets. That yearly tax is divided by the paydays again. This page follows the method the IRS gives employers in Publication 15-T.",
        "For 2027 the standard deduction is $16,600 for single people, $33,200 for couples filing jointly and $24,925 for heads of household. If the box in Step 2 of your W-4 is checked, the deduction and the brackets are cut in half, because the other job uses the rest.",
      ],
      formula: [
        "Taxable pay = (gross − pre-tax deductions) × paydays − deduction",
        "Withholding = (tax on taxable pay − credits) ÷ paydays",
      ],
    },
    {
      heading: "State tax, and the states without one",
      paragraphs: [
        "Nine states don't tax wages in 2027: Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington and Wyoming. Washington has passed a tax on income above $1 million that is due to start in 2028.",
        "Everywhere else, use your average rate, not the top bracket. The easiest way is to divide the state tax on your last pay stub by your taxable pay. Some places take more, such as New York City's own income tax or California's disability insurance, which is 1.4% of pay in 2027. Put those under local and other payroll taxes.",
      ],
    },
    {
      heading: "Why putting $125 in a 401(k) doesn't cost you $125",
      paragraphs: [
        "Money you put in a traditional 401(k) isn't taxed as income this year. On the $2,500 paycheck above, 5% is $125, but take-home pay falls by only $110, to $1,985.21. Federal tax drops by the other $15. Social Security and Medicare stay the same.",
        "Health insurance through an employer usually saves more, because premiums skip those two taxes as well. To see what the savings become over time, use the [401(k) calculator](/tools/401k-calculator).",
      ],
    },
  ],
  useCases: [
    "Comparing a job offer with what you take home now.",
    "Checking the first pay stub of a new year.",
    "Seeing what a raise is worth after tax.",
    "Testing a change to your W-4 before you hand it in.",
    "Deciding how much of each paycheck can go into a 401(k).",
  ],
  faq: [
    {
      question: "Why is my real paycheck a little different?",
      answer:
        "Common reasons are state rules with their own deductions, taxable benefits, an older Form W-4 from before 2020, or a bonus taxed at a flat rate. This is an estimate, so your pay stub is the one that counts.",
    },
    {
      question: "Is every two weeks the same as twice a month?",
      answer:
        "No. Every two weeks means 26 paychecks a year, and twice a month means 24. On the same salary, each of the 26 is smaller, but two months a year bring a third one.",
    },
    {
      question: "Why does my take-home pay go up late in the year?",
      answer:
        "Social Security stops once your pay for the year passes a limit: $184,500 in 2026 and $192,300 in 2027. After that you keep the 6.2%. It starts again in January.",
    },
    {
      question: "Are tips and overtime tax-free now?",
      answer:
        "Not fully. Through 2028, some tips and the extra part of overtime can be deducted from federal income tax, up to a limit. To see it in your paycheck, add the amount to Step 4(b) of your W-4. Social Security and Medicare still apply.",
    },
    {
      question: "How do children change my paycheck?",
      answer:
        "Each child under 17 on your W-4 takes $2,300 off your federal tax for 2027, or $2,200 for 2026. Other dependents take off $500 each. Over a year of biweekly pay, one child adds about $88 to each paycheck, as long as you owe that much tax.",
    },
    {
      question: "I am a contractor. Can I use this?",
      answer:
        "No. Nothing is withheld from 1099 income, and you pay both halves of Social Security and Medicare. Use the self-employment tax calculator instead.",
    },
  ],
});
