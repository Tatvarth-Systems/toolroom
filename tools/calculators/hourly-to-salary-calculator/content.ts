import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your pay before tax and choose what it is for: an hour, a day, a week, a month or a year.",
    "Set the hours and days you work in a week.",
    "If some weeks of the year are unpaid, lower the number of paid weeks.",
    "Add a raise in percent to compare your pay before and after.",
  ],
  sections: [
    {
      heading: "From an hourly wage to a yearly salary",
      paragraphs: [
        "A full-time week of 40 hours, 52 weeks a year, is 2,080 paid hours. So $28 an hour is $58,240 a year. For a quick estimate in your head, double the hourly wage and add three zeros: $28 becomes about $56,000. The estimate is a little low, because it counts 2,000 hours.",
        "Going the other way, divide the salary by the hours. A salary of $65,000 is $31.25 an hour.",
      ],
      formula: [
        "Yearly pay = Hourly wage × Hours a week × Paid weeks",
        "Hourly wage = Yearly pay ÷ (Hours a week × Paid weeks)",
      ],
      table: {
        caption: "Hourly wages as a salary, at 40 hours a week for 52 weeks",
        head: ["An hour", "A month", "A year"],
        rows: [
          ["$15", "$2,600", "$31,200"],
          ["$20", "$3,466.67", "$41,600"],
          ["$25", "$4,333.33", "$52,000"],
          ["$30", "$5,200", "$62,400"],
          ["$40", "$6,933.33", "$83,200"],
          ["$50", "$8,666.67", "$104,000"],
        ],
      },
    },
    {
      heading: "Every two weeks is not twice a month",
      paragraphs: [
        "Pay every two weeks comes 26 times a year, and pay twice a month comes 24 times. On $58,240 a year that is $2,240 against $2,426.67 for each payment. The year adds up to the same.",
        "With pay every two weeks, two months of the year bring a third payment. If your rent and bills are monthly, plan with two payments a month and treat the extra ones as savings.",
      ],
    },
    {
      heading: "Unpaid weeks and part-time work",
      paragraphs: [
        "Leave the weeks at 52 if your holidays are paid. If you are paid only for hours you work, take the time off out. Two unpaid weeks bring $28 an hour down from $58,240 to $56,000 a year.",
        "For part-time work, enter your real hours. Three days of 8 hours at $28 come to $34,944 a year. If your hours change from week to week, use the average of the last two or three months.",
      ],
    },
    {
      heading: "Comparing an hourly job with a salaried one",
      paragraphs: [
        "The yearly figure is only the start. An hourly job usually pays for extra hours, and many salaried jobs don't. If a $65,000 job really takes 50 hours a week, it pays $25 for each hour. Paid leave, health cover and pension contributions can be worth thousands more.",
        "All figures here are before tax and other deductions. To see what longer weeks bring in, use the [overtime pay calculator](/tools/overtime-pay-calculator).",
      ],
    },
  ],
  useCases: [
    "Comparing an hourly job offer with a salaried one.",
    "Finding your hourly rate before you ask for a raise.",
    "Budgeting by month when you are paid by the hour.",
    "Writing a job ad that shows both the hourly and the yearly pay.",
  ],
  faq: [
    {
      question: "How much is $25 an hour a year?",
      answer:
        "$52,000 before tax, at 40 hours a week for 52 weeks. That is $1,000 a week or about $4,333 a month.",
    },
    {
      question: "How many work hours are in a year?",
      answer:
        "2,080 at 40 hours a week for 52 weeks. At 37.5 hours a week it is 1,950. These include paid holidays and leave.",
    },
    {
      question: "How do I turn a yearly salary into an hourly rate?",
      answer:
        "Divide it by the paid hours in the year. $65,000 ÷ 2,080 is $31.25. Choose Year in the calculator and the hourly rate comes first.",
    },
    {
      question: "Does this show my take-home pay?",
      answer:
        "No. It shows gross pay. Tax, social security, insurance and pension payments come off that and differ by country and person.",
    },
    {
      question: "How do I work out a raise?",
      answer:
        "Multiply your pay by the percentage and divide by 100. A 5% raise on $28 is $1.40, so the new wage is $29.40 an hour, or $2,912 more a year.",
    },
  ],
});
