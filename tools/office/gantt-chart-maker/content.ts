import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter a title, the first day and the days your team works.",
    "Add the tasks with their length in working days, or paste them from Excel.",
    "Under After, write the row numbers a task has to wait for.",
    "Check what decides the end date, and shorten that first.",
    "Print the chart on one page or save it as a picture.",
  ],
  sections: [
    {
      heading: "An example: moving an office",
      paragraphs: [
        "The list below starts on Monday, 4 January 2027, with work from Monday to Friday. You enter the first three columns and get the dates.",
      ],
      table: {
        caption: "Office move",
        head: ["Row and task", "Days", "After", "Dates"],
        rows: [
          ["2 Measure the new office", "2", "", "4 to 5 Jan"],
          ["3 Get quotes from movers", "4", "", "4 to 7 Jan"],
          ["4 Order desks and cables", "5", "2", "6 to 12 Jan"],
          ["6 Set up internet", "3", "4", "13 to 15 Jan"],
          ["7 Pack", "3", "3", "8 to 12 Jan"],
          ["8 Moving day", "1", "6, 7", "18 Jan"],
        ],
      },
    },
    {
      heading: "What decides the end date",
      paragraphs: [
        "Some tasks can slip without harm. In the example, packing may be three days late and moving day stays the same. But if the desks arrive a day later, everything after them moves. This chain is called the critical path, and the chart shows it in red.",
        "To finish earlier, shorten a task on that chain, or let two of its tasks run side by side. Extra effort anywhere else changes nothing.",
      ],
    },
    {
      heading: "How to write what comes first",
      paragraphs: [
        "Most tasks simply wait for another one. A number and a sign cover the special cases.",
      ],
      table: {
        caption: "The After column",
        head: ["You write", "It means"],
        rows: [
          ["2", "Starts on the working day after row 2 ends"],
          ["2, 3", "Waits for both rows"],
          [
            "2+3",
            "Leaves three working days in between, such as paint that dries",
          ],
          ["2-1", "Starts one working day before row 2 ends"],
        ],
      },
    },
    {
      heading: "Working days, holidays and milestones",
      paragraphs: [
        "Lengths count working days only, so five days from a Thursday end on the next Wednesday. Add public holidays in the field for days off. Not before is for tasks that depend on a date and not on a task, such as the day you get the keys.",
        "A task of 0 days is a milestone and appears as a diamond: a contract is signed, a site goes live. Headings group the tasks under them and show how much is done.",
      ],
    },
    {
      heading: "Plans that survive the first week",
      paragraphs: [
        "Keep tasks between one and ten days. A task of a month hides its problems until the last week. Write tasks as something that can be finished, such as Order desks, not Furniture. Give each one a single owner, even if several people help.",
        "Leave some air before a date you promised. Rather than adding a day to every task, put one task called Reserve in front of the final milestone. Everyone can see it there, and you notice when it shrinks.",
      ],
    },
  ],
  useCases: [
    "Showing a client when their website or fit-out will be ready.",
    "Planning a wedding, a move or a product launch.",
    "Adding a time plan to a tender or a loan application.",
    "The project plan for a dissertation or a college report.",
  ],
  faq: [
    {
      question: "Is there a watermark or a limit?",
      answer:
        "There is no watermark and no account. A plan can hold 150 rows, which is about as much as anyone can read on one page.",
    },
    {
      question: "How do I get the chart into Word or PowerPoint?",
      answer:
        "Save it as PNG and insert the picture. SVG stays sharp at any size and also works in current versions of Office.",
    },
    {
      question: "Can I bring in tasks from Excel?",
      answer:
        "Yes. Copy the cells with their headings and use Paste from Excel. Columns called Task, Days, After, Start, Owner and Done are recognised in any order. Saving as CSV brings the dates back into your sheet.",
    },
    {
      question: "How do I change the plan next week?",
      answer:
        "Tick Remember on this device, or save a file and open it again. Then enter how much is done and change the days. The dates follow.",
    },
    {
      question: "What if my chart is too wide for the page?",
      answer:
        "Choose weeks or months for the time line, or A3 paper. The page tells you when the print would become too small to read.",
    },
  ],
});
