import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your age on the day the job ends and your full years in the job.",
    "Enter your pay before tax, per week or per year.",
    "Choose when the job ends, because the legal limits change every April.",
    "Tick the box if you work in Northern Ireland.",
    "Add your employer's offer to compare it with the legal minimum.",
  ],
  sections: [
    {
      heading: "How statutory redundancy pay is worked out",
      paragraphs: [
        "You qualify after two full years with the same employer. Each full year then earns you part of a week's pay, depending on how old you were in it: half a week for years under age 22, one week for years from 22 to 40, and a week and a half from 41.",
        "At 45, with ten years in the job and £600 a week, four years count at 1.5 weeks and six at one week. That is 12 weeks, or £7,200. The years are counted backwards from the end of the job, and at most 20 of them count.",
      ],
      table: {
        caption: "Examples for jobs that end on or after 6 April 2026",
        head: ["Age", "Years", "Weekly pay", "Redundancy pay"],
        rows: [
          ["21", "3", "£400", "£600"],
          ["24", "5", "£400", "£1,400"],
          ["41", "2", "£500", "£1,000"],
          ["42", "3", "£500", "£1,750"],
          ["45", "10", "£600", "£7,200"],
          ["63", "25", "£900", "£22,530"],
        ],
      },
      formula: [
        "Weeks = years from 41 × 1.5 + years from 22 to 40 × 1 + years under 22 × 0.5",
        "Redundancy pay = weeks × weekly pay, up to the legal limit",
      ],
    },
    {
      heading: "The limit on a week's pay",
      paragraphs: [
        "The law counts only part of a high salary. For jobs that end from 6 April 2026 the limit is £751 a week in Great Britain, so nobody gets more than £22,530. In Northern Ireland it is £783 a week and £23,490 at most.",
        "For the year before, the limits were £719 and £749. What decides is the date the job ends, not the date you were told. New limits come every April, and those for April 2027 weren't known when this page was checked in December 2026.",
      ],
    },
    {
      heading: "Notice pay and holiday come on top",
      paragraphs: [
        "Redundancy pay is only one part of the money. You are also due notice: one week once you have been there for a month, then from two years one week for each full year, up to 12. You either work it or get paid instead. Your contract may promise longer notice.",
        "Holiday you have earned but not taken must be paid too. The [holiday entitlement calculator](/tools/uk-holiday-entitlement-calculator) works out how many days that is.",
      ],
    },
    {
      heading: "What is taxed and what isn't",
      paragraphs: [
        "The first £30,000 of redundancy pay is free of tax. If your employer pays more than the legal minimum, both amounts count together towards it. Notice pay, holiday pay and unpaid wages are taxed like normal pay, so they reach your bank smaller than they look here.",
      ],
    },
  ],
  useCases: [
    "Checking the figure in a redundancy letter.",
    "Planning how long the money will last while you look for work.",
    "Comparing voluntary redundancy with the legal minimum.",
    "Working out the cost before a small firm has to let someone go.",
    "Seeing whether waiting for another full year in the job matters.",
  ],
  faq: [
    {
      question: "Do I get anything if I have been there for under two years?",
      answer:
        "Not statutory redundancy pay. You still get notice or notice pay, your wages and any holiday you haven't taken. Look in your contract as well, because some employers pay redundancy from the first year.",
    },
    {
      question: "Which weekly pay should I use?",
      answer:
        "Your average pay before tax over the 12 weeks before the day you got your notice. On a fixed salary, choose “Per year” and the calculator divides it by 52. If your pay goes up and down, add up the 12 weeks and divide by 12.",
    },
    {
      question: "Can I lose my right to redundancy pay?",
      answer:
        "Yes, if your employer offers to keep you on, or offers suitable other work and you refuse it without a good reason. Being dismissed for misconduct isn't redundancy either.",
    },
    {
      question: "How long do I have to claim?",
      answer:
        "Six months from the date your job ends. If your employer doesn't pay, write to them first. Acas gives free advice, or the Labour Relations Agency in Northern Ireland, and a tribunal can decide if you can't agree.",
    },
    {
      question: "Does part-time work count?",
      answer:
        "Yes. Part-time years count like full-time ones, and the weekly pay is what you earn in your part-time week.",
    },
    {
      question: "Is my employer's better offer worked out the same way?",
      answer:
        "Often it is, with a higher multiple or without the limit on weekly pay, but that is up to the employer. Enter the offer and the calculator shows whether it is at least the legal minimum and how much of it is taxed.",
    },
  ],
});
