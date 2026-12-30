import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the start and finish time for each day, and the unpaid break in minutes.",
    "Add more days as you need. A new day copies the times of the one before.",
    "Add your pay per hour to see what you have earned.",
    "If you are paid overtime, choose when it starts and the rate.",
    "Read the total, and copy the timesheet.",
  ],
  sections: [
    {
      heading: "Adding up hours by hand",
      paragraphs: [
        "Subtract the start from the finish, then take off the break. From 9:30 to 18:00 is 8 hours 30 minutes. With a 45-minute lunch, that is 7 hours 45 minutes. With 8 hours 30 on Tuesday and 7 hours on Wednesday, the total is 23 hours 15 minutes.",
        "Add hours and minutes apart from each other. When the minutes pass 60, turn them into an hour. Typing 7.45 + 8.30 + 7.00 into an ordinary calculator gives 22.75, which is wrong.",
      ],
      formula: ["Hours worked = Finish − Start − Break"],
    },
    {
      heading: "Decimal hours for payroll",
      paragraphs: [
        "Payroll and invoices use decimals, where 7 hours 45 minutes is 7.75 and not 7.45. Divide the minutes by 60. In the example, 23 hours 15 minutes is 23.25 hours, and at ₹200 an hour that is ₹4,650.",
      ],
      formula: ["Decimal hours = Hours + Minutes ÷ 60"],
      table: {
        caption: "Minutes as a decimal",
        head: ["Minutes", "Decimal"],
        rows: [
          ["6", "0.1"],
          ["15", "0.25"],
          ["20", "0.33"],
          ["30", "0.5"],
          ["40", "0.67"],
          ["45", "0.75"],
          ["50", "0.83"],
        ],
      },
    },
    {
      heading: "Night shifts",
      paragraphs: [
        "If the finish is earlier than the start, the shift is taken to run past midnight. From 22:00 to 06:00 is 8 hours, or 7 hours 30 minutes with a half-hour break. Enter the shift under the day it began. A single shift has to be shorter than 24 hours.",
      ],
    },
    {
      heading: "Overtime",
      paragraphs: [
        "Overtime can start after a number of hours in a day or over the whole period you enter. Say it starts after 8 hours a day at double pay. Tuesday's 8 hours 30 minutes then has 30 minutes of overtime, and the pay for the three days rises from ₹4,650 to ₹4,750.",
        "The rules depend on your country, your state and your contract. Some places apply a daily and a weekly limit together, and some jobs have no overtime. The figures filled in are common starting points and not legal advice, so check what applies to you. For the rules of the United States and California, use the [overtime pay calculator](/tools/overtime-pay-calculator).",
      ],
    },
    {
      heading: "Keeping a good record",
      paragraphs: [
        "Write down your times on the day itself. Note breaks as well, since a missed break is a common cause of disputes. Nothing is stored on this page, so copy the timesheet at the end of the week and keep it with your payslips.",
      ],
    },
  ],
  useCases: [
    "Checking your hours against a payslip.",
    "Preparing a timesheet for a client.",
    "Adding up shifts for part-time staff.",
    "Turning hours and minutes into decimals for an invoice.",
  ],
  faq: [
    {
      question: "How do I calculate hours worked with a lunch break?",
      answer:
        "Take the start time from the finish time, then subtract the break. 9:00 to 17:30 with 30 minutes off is 8 hours.",
    },
    {
      question: "What is 7 hours 30 minutes as a decimal?",
      answer: "7.5 hours. Thirty minutes is half of 60.",
    },
    {
      question: "Can I enter more than one shift in a day?",
      answer:
        "Yes. Add a line for each shift. If overtime is counted by day, enter the split shift as one line with the gap as a break.",
    },
    {
      question: "Does it round to the nearest 15 minutes?",
      answer:
        "No. It uses the exact times. If your employer rounds, enter the rounded times.",
    },
    {
      question: "Why does it show times as AM and PM?",
      answer:
        "The time boxes follow the settings of your phone or computer. The sums are the same either way.",
    },
  ],
});
