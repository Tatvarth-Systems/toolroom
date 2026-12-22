import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "To find a week number, choose a date. Today is filled in.",
    "To find the dates of a week, choose Week to dates and enter the year and the week.",
    "Read the week in the standard ISO form, with its first and last day.",
  ],
  sections: [
    {
      heading: "How ISO weeks work",
      paragraphs: [
        "Most of the world, and most business software, follows the ISO 8601 standard. Weeks begin on Monday, and week 1 is the week with the year's first Thursday in it. That is the same as the week that contains 4 January.",
        "A week is never split between two years. So the days around New Year can belong to a week of the year before or after. Friday, 1 January 2027 is in week 53 of 2026, and week 1 of 2027 begins on Monday, 4 January.",
      ],
      table: {
        caption: "When week 1 begins",
        head: ["Year", "Week 1 begins", "Weeks in the year"],
        rows: [
          ["2025", "30 Dec 2024", "52"],
          ["2026", "29 Dec 2025", "53"],
          ["2027", "4 Jan 2027", "52"],
          ["2028", "3 Jan 2028", "52"],
          ["2029", "1 Jan 2029", "52"],
          ["2030", "31 Dec 2029", "52"],
        ],
      },
    },
    {
      heading: "Why some years have 53 weeks",
      paragraphs: [
        "Fifty-two weeks are 364 days, one or two days short of a year. The extra days add up, and every five or six years there is a 53rd week. It happens when 1 January is a Thursday, or a Wednesday in a leap year. 2026 has 53 weeks and so will 2032. Payroll and sales reports that compare one year with the next need care in those years.",
      ],
    },
    {
      heading: "The American way",
      paragraphs: [
        "In the United States, weeks often begin on Sunday, and week 1 is simply the week with 1 January in it, however short. By that count 1 January 2027 is in week 1, and Sunday, 3 January starts week 2, while the ISO week is still 53. If a colleague's week number differs from yours by one, this is almost always the reason. Agree on the standard, or give the dates as well.",
      ],
    },
    {
      heading: "Week numbers in a spreadsheet",
      paragraphs: [
        "In Excel and Google Sheets, `=ISOWEEKNUM(A1)` gives the ISO week. `=WEEKNUM(A1)` gives the American one, which catches many people out. When you group data by week, store the ISO year next to the week. If you use the calendar year, 1 January 2027 ends up in “2027 week 53”, which doesn't exist.",
      ],
      formula: ["2026-W53 means week 53 of 2026"],
    },
  ],
  useCases: [
    "Finding the current week for a production plan.",
    "Reading a delivery date given as a calendar week.",
    "Grouping sales figures by week.",
    "Checking a week number in someone else's report.",
  ],
  faq: [
    {
      question: "What week is it now?",
      answer:
        "The page opens with today's date, so the week number shown first is the current one.",
    },
    {
      question: "How many weeks are in a year?",
      answer:
        "52 or 53 by the ISO count. As plain days, 365 days are 52 weeks and 1 day.",
    },
    {
      question: "Does the week start on Sunday or Monday?",
      answer:
        "On Monday in the ISO standard. Calendars in the US, India and Japan often show Sunday first, but that doesn't change the ISO week.",
    },
    {
      question: "What does CW or KW mean?",
      answer:
        "CW is short for calendar week, and KW for Kalenderwoche, the same thing in German. Both normally mean the ISO week.",
    },
    {
      question: "What is the day of the year?",
      answer:
        "Its place in the year, from 1 to 365 or 366. 1 February is always day 32.",
    },
  ],
});
