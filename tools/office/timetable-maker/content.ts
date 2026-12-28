import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Write your subjects, with the teacher or room and the lessons they need each week.",
    "Open Days and times, choose the days and let the lesson times be worked out.",
    "Pick a subject and click the lessons where it belongs.",
    "Press Fill the free lessons to spread the rest over the week.",
    "Read the checks, then print the page or save it as a picture.",
  ],
  sections: [
    {
      heading: "How the free lessons are filled",
      paragraphs: [
        "Place the fixed lessons first, such as the lab that is only free on Tuesday or the sports ground on Friday. The rest is then spread by simple rules: a subject goes on days where it isn't taught yet, not twice in a row if that can be avoided, and the subject with the most lessons left comes first.",
        "The result is a starting point, not a perfect plan. It doesn't know which teacher is busy in another class. If you make timetables for a whole school, compare the finished sheets for each teacher before you hand them out.",
      ],
    },
    {
      heading: "How many lessons fit into a week",
      paragraphs: [
        "Six lessons on six days are 36 places. The example uses all of them. The page counts them for you and says when the subjects ask for more than the week has.",
      ],
      table: {
        caption: "The week of the example",
        head: ["Subject", "Lessons a week"],
        rows: [
          ["Maths", "7"],
          ["English", "6"],
          ["Science", "6"],
          ["Hindi", "5"],
          ["Social Science", "5"],
          ["Computer", "3"],
          ["Sports and Art", "2 each"],
          ["Together", "36"],
        ],
      },
    },
    {
      heading: "Working out the times",
      paragraphs: [
        "Give the start of the day, the number of lessons, their length and the break. Six lessons of 40 minutes from 8:00, with a break of 20 minutes, end at 12:20. You can change every time by hand afterwards, for example for a longer last lesson or a prayer before the first.",
      ],
      formula: [
        "End of the day = start + lessons × length + breaks",
        "8:00 + 6 × 40 min + 20 min = 12:20",
      ],
    },
    {
      heading: "A study plan that lasts longer than a week",
      paragraphs: [
        "For your own study plan, use subjects as they are and lessons as study blocks of 40 to 50 minutes. Put the hardest subject where you are most awake, and leave one block a day empty. That block takes up whatever went wrong before, and it is the reason why the plan is still alive in the third week.",
        "For exam weeks, a page with dates helps more than a fixed week. The [printable planner](/tools/printable-planner) has one for days and one for weeks.",
      ],
    },
  ],
  useCases: [
    "Class teachers who need a sheet for the classroom door.",
    "Students who put lectures, labs and coaching on one page.",
    "Parents who plan homework, tuition and free time.",
    "Trainers with a fixed weekly course plan.",
  ],
  faq: [
    {
      question: "Can I make timetables for several classes?",
      answer:
        "Yes, one after the other. Save a file for each class and open it again when something changes. Clashes between classes aren't checked.",
    },
    {
      question: "Can I print it larger?",
      answer:
        "Choose A3 before you print. The page is drawn in lines and text, so it stays sharp. A copy shop can enlarge the PDF to A2 as well.",
    },
    {
      question: "How do I put it on my phone?",
      answer:
        "Save it as PNG and set the picture as your lock screen or send it by WhatsApp.",
    },
    {
      question: "What is the difference to the staff rota maker?",
      answer:
        "A timetable repeats every week and is about subjects. The [staff rota maker](/tools/staff-rota-maker) plans people, shifts, hours and rest for certain dates.",
    },
  ],
});
