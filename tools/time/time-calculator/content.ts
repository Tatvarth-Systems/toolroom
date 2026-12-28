import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "To add times, type or paste them with one on each line. Start a line with a minus to take that time away.",
    "Say if 2:45 means hours and minutes, or minutes and seconds as on a video.",
    "To measure a stretch of the day, choose Between two times and pick the start and the end.",
    "To move a clock time, choose Later or earlier and enter how far.",
  ],
  sections: [
    {
      heading: "Adding hours and minutes",
      paragraphs: [
        "Time runs in sixties, so an ordinary calculator gets it wrong. 2:45 plus 1:50 is not 3.95. Add the minutes first: 45 and 50 make 95, which is 1 hour 35 minutes. Then add the hours: 2, 1 and that extra 1 make 4 hours 35 minutes.",
        "The list on this page goes further. After 2:45 and 1h 50m it adds 35 minutes and takes away 20, which leaves 4 hours 50 minutes. The running total below the list shows each step, so a mistyped line is easy to spot.",
      ],
      formula: [
        "Total minutes = Hours × 60 + Minutes",
        "Hours = Total minutes ÷ 60, and the remainder is the minutes",
      ],
    },
    {
      heading: "Ways to write a time",
      paragraphs: [
        "You can mix these in one list. A number without a unit counts as hours, or as minutes if you chose minutes and seconds.",
      ],
      table: {
        caption: "What each form means",
        head: ["You write", "It is read as"],
        rows: [
          [
            "`1:30`",
            "1 hour 30 minutes, or 1 minute 30 seconds if you chose that",
          ],
          ["`1:30:15`", "1 hour 30 minutes 15 seconds"],
          ["`1h 30m`", "1 hour 30 minutes"],
          ["`1.5 hours`", "1 hour 30 minutes"],
          ["`-45 min`", "45 minutes taken away"],
        ],
      },
    },
    {
      heading: "Adding up videos, songs and laps",
      paragraphs: [
        "For lengths such as 3:45, choose minutes and seconds. Three clips of 3:45, 4:20 and 2:58 last 11 minutes 3 seconds. Copy the lengths from a playlist or a spreadsheet column and paste them in one go. The average is shown as well, which helps with lap times.",
      ],
    },
    {
      heading: "Clock times, before and after midnight",
      paragraphs: [
        "From 9:15 in the morning to 5:40 in the afternoon is 8 hours 25 minutes. If the end is earlier than the start, it is taken to be on the next day, so 10 at night to 6 in the morning is 8 hours.",
        "Moving a time works the same way. A flight that leaves at 9:30 in the evening and takes 9 hours 45 minutes lands at 7:15 the next morning, by the clock of the place it left. For the local time at the other end, use the [time zone converter](/tools/time-zone-converter). On the nights when clocks change for summer time, the real answer is an hour off.",
      ],
    },
  ],
  useCases: [
    "Adding up the lessons of an online course.",
    "Finding when a slow-cooked dinner will be ready.",
    "Totalling lap times or practice sessions.",
    "Working out how long a meeting or a journey took.",
  ],
  faq: [
    {
      question: "How do I add hours and minutes together?",
      answer:
        "Add the minutes and the hours separately. Every 60 minutes become one more hour. 2:45 plus 1:50 is 4:35.",
    },
    {
      question: "How many hours is 100 minutes?",
      answer: "1 hour 40 minutes, or 1.67 hours as a decimal.",
    },
    {
      question: "Why do I see 1.5 as well as 1 hour 30 minutes?",
      answer:
        "They are the same time. The decimal is handy for multiplying, for example with a price per hour.",
    },
    {
      question: "Can the result be more than 24 hours?",
      answer:
        "Yes. The total keeps counting in hours, so 26 hours 5 minutes stays 26 hours 5 minutes.",
    },
    {
      question: "Can I use it for a timesheet with breaks and pay?",
      answer:
        "You can add up hours here. For start and finish times on several days, with breaks, overtime and pay, the timesheet calculator does it in one step.",
    },
  ],
});
