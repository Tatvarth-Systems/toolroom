import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Click a person and change the name, job title and team.",
    "Use Add someone under them to build the chart from the top down.",
    "Or import a list from Excel with names, titles and bosses.",
    "Choose colors, and show everyone or only one team.",
    "Print the chart or save it as a picture.",
  ],
  sections: [
    {
      heading: "Import from Excel",
      paragraphs: [
        "Most companies have the list already, in payroll or attendance software. It needs one row for each person and a column that says who they report to. The headings may be in any order.",
      ],
      table: {
        caption: "A list that works",
        head: ["Name", "Job title", "Reports to", "Team"],
        rows: [
          ["Asha Rao", "Managing Director", "", "Management"],
          ["Bilal Khan", "Head of Sales", "Asha Rao", "Sales"],
          ["Esha Patil", "Sales Executive", "Bilal Khan", "Sales"],
          ["", "Accountant", "Asha Rao", "Accounts"],
        ],
      },
    },
    {
      heading: "When two people have the same name",
      paragraphs: [
        "If your list has employee numbers, add them as a column called ID and use the number under Reports to. Without numbers, the first person with that name is taken as the boss, and a note tells you so. You also see which bosses are missing from the list and if people report to each other in a circle.",
      ],
    },
    {
      heading: "Open positions",
      paragraphs: [
        "Leave the name blank and keep the job title. The box gets a dashed line, so everybody sees that the post exists and is not filled. This helps when you plan hiring, and it shows a new manager which work has no owner today.",
      ],
    },
    {
      heading: "Keep it readable",
      paragraphs: [
        "A chart with 60 people in one row can't be read on any page. Three things help. Put the last level under each other, which is the setting we start with. Show one department at a time and print a page for each. Or print the whole company on A3.",
        "The line above the chart tells you who has the most direct reports. More than eight or ten people under one manager is often a sign that a team lead is missing.",
      ],
    },
    {
      heading: "What to leave out",
      paragraphs: [
        "An organisation chart is passed around. Names, titles and teams are enough. Phone numbers, salaries and grades belong in another file. When someone leaves, remove them and their team moves up to the next boss, so nobody drops off the chart.",
      ],
    },
  ],
  useCases: [
    "Showing new employees who is who in their first week.",
    "Planning a restructuring before anyone else sees it.",
    "Adding the team structure to a tender or an ISO manual.",
    "Drawing the committee of a housing society or a club.",
  ],
  faq: [
    {
      question: "Is my employee list uploaded?",
      answer:
        "No. The file is read in your browser and the chart is drawn there. That matters most for plans that nobody should know about yet.",
    },
    {
      question: "How many people can it show?",
      answer: "Up to 400. Above about 50, print one department at a time.",
    },
    {
      question: "Can one person have two bosses?",
      answer:
        "No, a box hangs from one line. Choose the person who does the yearly review, and mention the other one in the job title, such as Designer (also Marketing).",
    },
    {
      question: "Can I edit the chart later?",
      answer:
        "Yes. Save a file, which this page opens again with everything in place. A picture can't be changed afterwards.",
    },
    {
      question: "How do I put it on our website?",
      answer:
        "Save it as SVG or PNG and place it like any other picture. Ask your colleagues before you publish their names.",
    },
  ],
});
