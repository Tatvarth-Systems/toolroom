import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your age, the age you want to retire at and your pay.",
    "Enter the share of your pay that goes into the plan, and what is in it now.",
    "Copy your employer's match from the plan documents. A 50% match on the first 6% is a common one.",
    "Check the growth and inflation figures, and change them to be more careful.",
    "Read the balance at retirement and the notes on your match and limit.",
  ],
  sections: [
    {
      heading: "What the match is worth",
      paragraphs: [
        "A match is part of your pay that you get only if you save. Take someone who is 35, earns $75,000 and has $40,000 in the plan. The employer adds 50 cents per dollar on the first 6% of pay. Putting in 6% is $4,500 a year and brings $2,250 from the employer.",
        "Putting in 3% leaves half of that match, $1,125, behind each year. With 7% growth and 3% raises, the 6% saver has $1,207,187 at 65 and the 3% saver $755,838.",
      ],
      formula: ["Match = Pay × matched share × match rate"],
      table: {
        caption: "The same person, by share of pay",
        head: ["You put in", "Balance at 65", "In today's money"],
        rows: [
          ["3%", "$755,838", "$360,340"],
          ["6%", "$1,207,187", "$575,517"],
          ["10%", "$1,608,385", "$766,786"],
          ["15%", "$2,109,883", "$1,005,871"],
        ],
      },
    },
    {
      heading: "Limits for 2027",
      paragraphs: [
        "The IRS caps what you can put in each year, across all your 401(k) and 403(b) plans. The employer's match doesn't count towards your own limit. From the year you turn 50 you can add a catch-up, and it is larger in the four years you turn 60 to 63.",
        "If your employer paid you more than $155,000 in 2026, your catch-up money for 2027 has to go in as Roth, which means after tax.",
      ],
      table: {
        caption: "401(k) limits",
        head: ["Limit", "2026", "2027"],
        rows: [
          ["You, under 50", "$24,500", "$25,500"],
          ["Catch-up from 50", "$8,000", "$8,500"],
          ["Catch-up at 60 to 63", "$11,250", "$11,750"],
          ["You and employer, without catch-up", "$72,000", "$75,000"],
        ],
      },
    },
    {
      heading: "Starting early counts for more than saving more",
      paragraphs: [
        "With nothing saved yet, 6% of a $75,000 salary and the same match, starting at 25 gives $2,039,108 at 65. Starting at 35 gives $902,696, and at 45 it gives $359,264. Waiting ten years costs more than half of the final balance, because the first deposits grow the longest.",
        "These figures assume a steady 7%. Markets don't move like that. At 5%, the one who starts at 25 ends with $1,304,021. Try a low figure and a high one, and plan for the low one.",
      ],
    },
    {
      heading: "Traditional or Roth",
      paragraphs: [
        "Money in a traditional 401(k) skips income tax now and is taxed when you take it out. Roth money is taxed now and comes out tax-free in retirement. The balance here is before tax in both cases, so a traditional balance is worth less than it looks. If you expect a higher tax rate later, Roth tends to win.",
        "To see how a change in your share affects payday, use the [paycheck calculator](/tools/us-paycheck-calculator).",
      ],
    },
  ],
  useCases: [
    "Finding the share of pay that gets the whole match.",
    "Checking that a raise doesn't push you over the yearly limit.",
    "Seeing what one more percent would do by retirement.",
    "Planning catch-up payments after 50.",
    "Comparing the retirement plans of two job offers.",
  ],
  faq: [
    {
      question: "How much should I put in?",
      answer:
        "At least enough to get the full match, since nothing else pays back that much at once. After that, many people clear expensive debt and build an emergency fund first, then raise the share by one percent with each raise.",
    },
    {
      question:
        "My employer matches 100% of 3% and 50% of the next 2%. How do I enter that?",
      answer:
        "Enter 100 on the first 3, then 50 on the next 2. With 5% of pay you get a 4% match.",
    },
    {
      question: "Is the match mine right away?",
      answer:
        "Not always. Many plans have a vesting schedule, so part of the match goes back if you leave in the first years. What you put in yourself is always yours.",
    },
    {
      question: "Can I reach the limit too early in the year?",
      answer:
        "Yes, and it can cost you. Some employers match each paycheck. If you hit the limit in September, there may be no match for the rest of the year. Ask if your plan has a true-up.",
    },
    {
      question: "What growth rate should I use?",
      answer:
        "Nobody knows the right one. Between 5% and 7% a year after fees is a common guess for a mix of stocks and bonds. Look at the figure in today's money too, because prices rise in the meantime.",
    },
    {
      question: "Does this work for a 403(b) or the TSP?",
      answer:
        "Yes, the main limits are the same. Some 403(b) and government 457(b) plans allow extra payments that this page doesn't include.",
    },
  ],
});
