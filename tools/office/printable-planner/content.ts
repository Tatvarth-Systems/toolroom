import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a page: day, week, habits, meals or a to-do list.",
    "Print the dates on it, or leave them off and use the page at any time.",
    "Set how many pages you want. The dates continue from page to page.",
    "Pick the hours, the paper and a color.",
    "Print the pages, or save them as a PDF for your tablet.",
  ],
  sections: [
    {
      heading: "Which page for what?",
      paragraphs: [
        "A planner fails when it asks for more than you want to write. Start with one kind of page for two weeks. Add a second only if you miss something.",
      ],
      table: {
        caption: "The five pages",
        head: ["Page", "Good for", "Paper"],
        rows: [
          ["Day", "Full days with fixed times", "One page a day"],
          ["Week", "Tasks without a fixed time", "One page a week"],
          ["Habits", "Things you want to do every day", "One page a month"],
          ["Meals", "Cooking and one shopping trip", "One page a week"],
          ["To-do list", "One project or one trip", "As many as you like"],
        ],
      },
    },
    {
      heading: "Three tasks at the top",
      paragraphs: [
        "The day page has room for three important tasks and a longer list below. That limit is on purpose. Three things that matter are what most people finish on a normal day next to calls, mails and surprises.",
        "Write the times of fixed appointments first, then place the three tasks in the gaps between them. Whatever is still open in the evening moves to tomorrow, or gets crossed out for good.",
      ],
    },
    {
      heading: "A habit sheet that you keep using",
      paragraphs: [
        "Take three to five habits and make them small: read 10 pages, not read more. Hang the sheet where you do the habit, such as next to the kettle. A missed day is normal. Try not to miss two in a row, because that is how a habit ends.",
        "Sundays are tinted, so you can see at a glance if weekends are the weak spot. The box at the foot is for a sentence at the end of the month: what helped, and what got in the way.",
      ],
    },
    {
      heading: "Printing and binding",
      paragraphs: [
        "For a ring binder, print on A4 and punch holes at the left. A5 pages fit into small binders, and two of them fit on one sheet of A4 if you choose two pages per sheet in the print window. Pages without dates can be printed once and copied.",
        "On a tablet, save the PDF and open it in a notes app such as GoodNotes or Samsung Notes. You can write on it with a pen, and nothing has to be printed.",
      ],
    },
  ],
  useCases: [
    "Students who plan the weeks before an exam.",
    "A family with one meal plan on the fridge.",
    "Small teams that start the week with one sheet of tasks.",
    "Anyone who thinks better with a pen than with an app.",
  ],
  faq: [
    {
      question: "Can I make a planner for a whole month?",
      answer:
        "Yes. Choose Day and up to 31 pages, or Week and five pages, or six for a month that touches six weeks. For a view of the whole month on one page, use the [printable calendar](/tools/printable-calendar).",
    },
    {
      question: "Are there pages without dates?",
      answer:
        "Yes. Untick Print the dates. There are lines for writing the date by hand, and one page is enough to print as many as you like.",
    },
    {
      question: "Can I change the headings?",
      answer:
        "You can change the title of each page. The headings of the boxes are fixed for now.",
    },
    {
      question: "Do I have to print it?",
      answer:
        "No. Save it as a PDF through the print window, or as a PNG, and use it on a tablet or phone.",
    },
  ],
});
