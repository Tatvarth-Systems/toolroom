import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the two dates, in any order.",
    "Tick Count both dates if the first and the last day should both be included.",
    "Read the days, then the same time in weeks, months and weekdays.",
  ],
  sections: [
    {
      heading: "Does the last day count?",
      paragraphs: [
        "This is the usual reason two people get different answers. From Monday to Friday is 4 days if you measure the gap, and 5 days if you count each day on a calendar. Neither is wrong.",
        "Measure the gap for things that pass overnight, such as hotel nights, interest on a loan or days until an exam. Count both dates for things you use on each day, such as leave, a rental car charged by calendar day, or an event that runs from the 3rd to the 5th.",
      ],
      formula: [
        "Gap = Later date − Earlier date",
        "Both dates included = Gap + 1",
      ],
      table: {
        caption: "From 15 January to 30 June 2027",
        head: ["Way of counting", "Answer"],
        rows: [
          ["Gap in days", "166 days"],
          ["Both dates included", "167 days"],
          ["In weeks", "23 weeks 5 days"],
          ["In months", "5 months 15 days"],
          ["Mondays to Fridays", "118 days"],
        ],
      },
    },
    {
      heading: "Months are not all alike",
      paragraphs: [
        "A month can be 28 to 31 days long, so “5 months 15 days” and “166 days” say the same thing in different ways. This page counts whole calendar months first, 15 January to 15 June, then the 15 days left over.",
        "The difference matters in contracts. Three months from 1 February 2027 is 1 May, which is 89 days. Ninety days is 2 May. If an agreement says months, count months, and if it says days, count days.",
      ],
    },
    {
      heading: "Leap years",
      paragraphs: [
        "2028 is a leap year, so any stretch that includes 29 February 2028 is a day longer. From 1 January to 31 December is 364 days in 2027 and 365 in 2028, measured as a gap. The calculator allows for this, so you don't have to.",
      ],
    },
    {
      heading: "Doing it in a spreadsheet",
      paragraphs: [
        'In Excel and Google Sheets, a date is stored as a number of days. Put the dates in A1 and B1, and `=B1-A1` gives the gap. If the result looks like a date, change the cell format to Number. `=DATEDIF(A1,B1,"m")` gives the whole months. To leave out weekends and holidays, use `NETWORKDAYS` or the [working days calculator](/tools/working-days-calculator).',
      ],
    },
  ],
  useCases: [
    "Counting the days until an exam or a wedding.",
    "Checking the nights in a hotel booking.",
    "Working out days of interest or late payment.",
    "Finding how long a project or a tenancy lasted.",
  ],
  faq: [
    {
      question: "How many days are there between two dates?",
      answer:
        "Subtract the earlier date from the later one. From 15 January to 30 June 2027 is 166 days.",
    },
    {
      question: "How do I count leave days?",
      answer:
        "Tick Count both dates, because you are away on the first and the last day. For leave that skips weekends, use the working days calculator.",
    },
    {
      question: "What happens if I enter the later date first?",
      answer:
        "The result is the same, and a note tells you the dates were turned round.",
    },
    { question: "How many weeks is 100 days?", answer: "14 weeks and 2 days." },
    {
      question: "Does it work for old dates?",
      answer:
        "Yes, using today's calendar throughout. For dates before a country adopted it, such as before 1752 in Britain and India, old records may be 10 or 11 days apart.",
    },
  ],
});
