import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Add for a later date, or Subtract for an earlier one.",
    "Enter the start date. Today is filled in.",
    "Enter how many, and pick days, weeks, months, years or weekdays.",
    "Read the date and its weekday. The table shows other common periods from the same start.",
  ],
  sections: [
    {
      heading: "Which day is day 1?",
      paragraphs: [
        "The start date is day 0. One day after 1 January is 2 January, and 30 days after it is 31 January. This is the normal way to count a payment term or a deadline that runs “from” a date.",
        "Some rules count the start date itself as day 1. A 30-day visa or a hotel stay may work like that. In that case subtract one from the number: a 30-day permit that begins on 1 January, counting that day, ends on 30 January.",
      ],
      table: {
        caption: "From Friday, 1 January 2027",
        head: ["Days", "After", "Before"],
        rows: [
          ["30", "Sunday, 31 Jan 2027", "Wednesday, 2 Dec 2026"],
          ["45", "Monday, 15 Feb 2027", "Tuesday, 17 Nov 2026"],
          ["60", "Tuesday, 2 Mar 2027", "Monday, 2 Nov 2026"],
          ["90", "Thursday, 1 Apr 2027", "Saturday, 3 Oct 2026"],
          ["180", "Wednesday, 30 Jun 2027", "Sunday, 5 Jul 2026"],
        ],
      },
    },
    {
      heading: "Sixty days or two months?",
      paragraphs: [
        "They are not the same. Sixty days after 1 January 2027 is 2 March. Two months after it is 1 March. Over six months the gap can grow to several days, so use the unit your contract uses. A notice period of “two months” should be counted in months.",
      ],
    },
    {
      heading: "When the month is too short",
      paragraphs: [
        "One month after 31 January would be 31 February, which doesn't exist. This page then gives the last day of the month, 28 February in 2027 or 29 February in 2028. Banks and most spreadsheets do the same. It means that adding a month and then taking one away may not bring you back to the same date.",
      ],
    },
    {
      heading: "Skipping weekends",
      paragraphs: [
        "Pick Weekdays to count only Monday to Friday. Ten weekdays after Friday, 1 January 2027 is Friday, 15 January. This suits delivery estimates such as “5 to 7 business days”. It doesn't know about public holidays or working Saturdays. For those, use the [working days calculator](/tools/working-days-calculator).",
      ],
    },
    {
      heading: "If the date falls on a holiday",
      paragraphs: [
        "A deadline that lands on a Sunday may move to the next working day, but only if the rule or the contract says so. Many bills and card payments don't move. When in doubt, aim for the working day before.",
      ],
    },
  ],
  useCases: [
    "Finding the due date of an invoice with 45-day terms.",
    "Working out the last day of a notice period.",
    "Checking when a 90-day return window closes.",
    "Counting back from an event to plan the tasks.",
  ],
  faq: [
    {
      question: "What date is 90 days from today?",
      answer:
        "Leave today as the start date and enter 90. The page opens with exactly this sum.",
    },
    {
      question: "How do I add days to a date in Excel?",
      answer:
        "Type `=A1+90` with the date in A1. For months, use `=EDATE(A1,3)`.",
    },
    {
      question: "Is 90 days the same as 3 months?",
      answer:
        "Not usually. Three months is 89 to 92 days, depending on the months.",
    },
    {
      question: "How do I find a date in the past?",
      answer:
        "Choose Subtract. 90 days before 1 January 2027 is 3 October 2026.",
    },
    {
      question: "Can I add years as well?",
      answer:
        "Yes. One year after 29 February 2028 is given as 28 February 2029.",
    },
  ],
});
