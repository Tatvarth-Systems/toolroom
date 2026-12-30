import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose how you work: fixed days, a shift pattern or irregular hours.",
    "Enter your days per week, your shifts, or the hours in each pay period.",
    "Say whether you work the whole leave year or start or leave during it.",
    "Add the days you have already taken to see what is left.",
  ],
  sections: [
    {
      heading: "How much holiday the law gives you",
      paragraphs: [
        "Almost every worker in the UK is entitled to 5.6 weeks of paid holiday a year. For five days a week that is 28 days. Work fewer days and the weeks stay the same, but each week is shorter: three days a week gives 16.8 days.",
        "The legal minimum stops at 28 days, even for six days a week. Your contract can give you more, never less. Bank holidays may be included in the 28 days, so “20 days plus bank holidays” is legal in England.",
      ],
      table: {
        caption: "Legal minimum holiday for a full year",
        head: ["Days worked per week", "Days of holiday"],
        rows: [
          ["1", "5.6"],
          ["2", "11.2"],
          ["3", "16.8"],
          ["4", "22.4"],
          ["5", "28"],
          ["6", "28"],
        ],
      },
      formula: ["Holiday = 5.6 × days worked per week, at most 28"],
    },
    {
      heading: "Starting or leaving during the year",
      paragraphs: [
        "In your first year you earn a twelfth of the holiday for each month you begin, and the total is rounded up to the next half day. Start a five-day job on 2 September in a leave year that ends on 31 March, and seven months begin before it ends: 28 × 7 ÷ 12 is 16.33, so you get 16.5 days.",
        "Leavers are counted by calendar days instead. Someone who works six days a week and leaves on 16 November, in a leave year that began on 1 July, was there for 139 of 366 days in that leap year. That gives 10.7 days. Whatever is untaken must be paid out.",
      ],
    },
    {
      heading: "Zero hours, casual and term-time work",
      paragraphs: [
        "If your hours change all the time, or you have weeks without work, holiday builds up as you go: 12.07% of the hours in each pay period. It is rounded to the nearest hour, and half an hour counts as a whole one. Work 30 hours in a week and you earn 4 hours of holiday, because 30 × 12.07% is 3.62.",
        "Where does 12.07% come from? A year has 52 weeks. Take off 5.6 weeks of holiday and 46.4 are left to work. Dividing 5.6 by 46.4 gives 12.07%.",
        "This method is the law in England, Scotland and Wales. Northern Ireland hasn't adopted it. Casual workers there get 5.6 weeks in proportion, and the Labour Relations Agency explains how to work it out.",
      ],
    },
    {
      heading: "Shift patterns such as four on, four off",
      paragraphs: [
        "Turn the pattern into an average week first. Four shifts every eight days is 3.5 shifts a week, and 5.6 times that is 19.6 shifts of holiday. Counting in shifts is fairer than counting in days off, because a week away covers a different number of shifts each time.",
        "If your shifts have different lengths, count the holiday in hours instead.",
      ],
    },
  ],
  useCases: [
    "Checking the holiday in a part-time contract.",
    "Working out how many days a new starter can take before the year ends.",
    "Finding out how much untaken holiday your last pay should include.",
    "Turning casual hours into holiday hours each payday.",
    "Giving a team on rotating shifts the same time off as office staff.",
  ],
  faq: [
    {
      question: "Do I get bank holidays on top?",
      answer:
        "Only if your contract says so. The law doesn't give anyone the right to a bank holiday off or to extra pay for working on one. Employers may count them as part of the 5.6 weeks.",
    },
    {
      question: "Can my employer round my holiday down?",
      answer:
        "No, not below the legal minimum. 16.8 days can become 17, but not 16.5. An employer can also let you take the odd part of a day as hours.",
    },
    {
      question: "What happens to holiday I don't take?",
      answer:
        "It is often lost at the end of the leave year, unless your contract lets you carry it over. You can carry it over by law in some cases, for example after sick leave or parental leave, or if your employer never gave you a fair chance to take it.",
    },
    {
      question: "Do I earn holiday while I am off sick or on maternity leave?",
      answer:
        "Yes. Holiday keeps building up during sick leave and during maternity, paternity and adoption leave, exactly as if you were at work.",
    },
    {
      question:
        "My contract gives me more than the minimum. Can I still use this?",
      answer:
        "This page works out only the legal part. For the extra days, your contract sets the rules, including what happens when you leave. Many employers use the same share of the year for all of it.",
    },
    {
      question: "How is this different from a PTO calculator?",
      answer:
        "This one follows UK law and gives you the minimum. The PTO calculator starts from any allowance you type in and shows how the balance grows each payday, which suits employers in countries such as the US.",
    },
  ],
});
