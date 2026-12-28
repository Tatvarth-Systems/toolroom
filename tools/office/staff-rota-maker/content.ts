import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Set the first day and how many weeks you plan.",
    "Write down your shifts with their times and how many people each needs.",
    "List your staff. Give part-timers a lower limit of hours.",
    "Mark leave first, then press Fill the gaps and change what you like.",
    "Read the checks, then print the sheet or send each person their message.",
  ],
  sections: [
    {
      heading: "How many people do you need?",
      paragraphs: [
        "A shop that is open seven days needs more staff than the number behind the counter, because everybody has days off. Multiply the people needed per day by seven and divide by the days one person works. Then add someone for leave and sick days.",
      ],
      table: {
        caption: "Staff for a place open all week",
        head: [
          "People needed per day",
          "Each works 6 days",
          "Each works 5 days",
        ],
        rows: [
          ["2", "3", "3"],
          ["3", "4", "5"],
          ["4", "5", "6"],
          ["6", "7", "9"],
          ["10", "12", "14"],
        ],
      },
    },
    {
      heading: "How the gaps are filled",
      paragraphs: [
        "The tool goes through the days in order. For every open place it takes the person with the fewest hours so far who isn't on leave, has had enough rest and stays within the limits. So hours and days off spread evenly, and nobody goes from a night shift straight into the morning.",
        "It never changes what you entered yourself. If it can't fill a place, the place stays open and the checks tell you which day. Plan the wishes of your staff by hand first, then let it do the rest.",
      ],
    },
    {
      heading: "What the law says in India",
      paragraphs: [
        "The labour codes have applied since 21 November 2025. The Occupational Safety, Health and Working Conditions Code allows eight hours of work a day and at most six days in a week. Overtime needs the worker's consent and is paid at twice the ordinary rate. The central rules of May 2026 add a limit of 48 hours a week.",
        "Shops and offices often follow the rules of their state, which can differ on opening hours, breaks and night work. The code gives no general number of hours between two shifts. We start with 11, the minimum in the European Union, because a shorter night leaves people tired. You can change every limit.",
      ],
    },
    {
      heading: "Night shifts",
      paragraphs: [
        "Give a shift that ends after midnight its real times, such as 22:00 to 06:00. All its hours count for the day on which it starts, and the rest is measured from six in the morning. Three shifts of eight hours around the clock work best when people move from morning to evening to night, not the other way round.",
      ],
    },
  ],
  useCases: [
    "A shop, café or clinic that is open longer than one shift.",
    "Security and housekeeping teams that work around the clock.",
    "Sharing weekend work fairly in a support team.",
    "Planning around leave in the festival season.",
  ],
  faq: [
    {
      question: "Can my staff see the rota online?",
      answer:
        "Not through this page, because nothing is uploaded. Copy the message for each person into WhatsApp, or send the whole week as a picture. For a notice board, print it on one page.",
    },
    {
      question: "How do I plan the next week?",
      answer:
        "Press Next period. The dates move on, people and shifts stay, and leave is cleared. Tick Remember on this device or save a file, and next week you only change what is different.",
    },
    {
      question: "Can someone work two shifts on one day?",
      answer:
        "Each person has one shift per day here. For a split day, add a shift that covers both parts and enter the time between them as the break.",
    },
    {
      question: "Does it calculate wages?",
      answer:
        "It adds up hours without the breaks. For pay and overtime, take the hours into the [timesheet calculator](/tools/timesheet-calculator).",
    },
    {
      question: "How large can a rota be?",
      answer:
        "Up to 60 people, eight kinds of shifts and five weeks. Several branches are easier to handle as one file each.",
    },
  ],
});
