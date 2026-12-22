import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the question that matches yours, such as a percentage of a number or an increase.",
    "Type the two numbers. The labels change to tell you which goes where.",
    "Read the answer and the related figures beside it.",
    "Follow the steps underneath to see how it was worked out, or to copy the method into homework.",
  ],
  sections: [
    {
      heading: "Six questions that all get called percentage",
      paragraphs: [
        "Per cent means out of a hundred, so 18% is 18 in every 100. Most confusion comes from mixing up what is being asked. “What is 18% of 2,500?” gives an amount, 450. “What percentage is 45 of 60?” gives a percentage, 75%. The menu puts each question in plain words, so you don't have to remember a formula.",
      ],
      formula: [
        "Part = Percentage ÷ 100 × Whole",
        "Percentage = Part ÷ Whole × 100",
        "Change % = (New − Old) ÷ Old × 100",
      ],
      table: {
        caption: "Common percentages as fractions",
        head: ["Percentage", "Fraction", "Of 2,000"],
        rows: [
          ["5%", "1/20", "100"],
          ["10%", "1/10", "200"],
          ["12.5%", "1/8", "250"],
          ["20%", "1/5", "400"],
          ["25%", "1/4", "500"],
          ["33.33%", "1/3", "about 667"],
          ["50%", "1/2", "1,000"],
          ["75%", "3/4", "1,500"],
        ],
      },
    },
    {
      heading: "Up 25% is undone by down 20%",
      paragraphs: [
        "A price goes from 800 to 1,000. That is a 25% increase, because the rise of 200 is compared with 800. If it falls back to 800, that is only a 20% decrease, because the same 200 is now compared with 1,000.",
        "It follows that adding a percentage and then taking the same percentage away doesn't bring you home. Add 20% to 100 and you have 120. Take 20% off that and you have 96.",
      ],
    },
    {
      heading: "Working backwards from a final price",
      paragraphs: [
        "A bill of 1,180 includes 18% tax. To find the price before tax, don't take 18% off 1,180. That gives 967.60, which is wrong, because the 18% was worked out on the smaller number. Divide by 1.18 instead and you get 1,000.",
        "The option “Find the value before a change” does this for increases and decreases together. For Indian GST with the CGST and SGST split, use the [GST calculator](/tools/gst-calculator).",
      ],
      formula: [
        "Before an increase = After ÷ (1 + % ÷ 100)",
        "Before a decrease = After ÷ (1 − % ÷ 100)",
      ],
    },
    {
      heading: "Per cent and percentage points",
      paragraphs: [
        "If an interest rate moves from 10% to 12%, it has risen by 2 percentage points. It has also risen by 20%, because 2 is a fifth of 10. Both are true and they sound very different, so check which one a headline means.",
      ],
    },
    {
      heading: "A trick for doing it in your head",
      paragraphs: [
        "You can swap the two numbers. 8% of 50 is awkward, but 50% of 8 is plainly 4, and the two are always equal. For anything else, find 10% by moving the decimal point one place, then build up from there: 15% is 10% plus half of it again.",
      ],
    },
  ],
  useCases: [
    "Turning marks into a percentage.",
    "Checking a pay rise, a rent increase or a price cut.",
    "Finding a price before tax or before a discount.",
    "Comparing this month's sales with last month's.",
  ],
  faq: [
    {
      question: "How do I find what percentage one number is of another?",
      answer:
        "Divide the first by the second and multiply by 100. For 45 marks out of 60, 45 ÷ 60 is 0.75, so the answer is 75%.",
    },
    {
      question: "How do I calculate a percentage increase?",
      answer:
        "Subtract the old value from the new one, divide by the old value and multiply by 100. From 800 to 1,000 is 200 ÷ 800, or 25%.",
    },
    {
      question: "Can a percentage be more than 100?",
      answer:
        "Yes. If sales go from 100 to 250 they have risen by 150%. A share of a whole can't pass 100%, but a change can.",
    },
    {
      question: "Why can't I find the percentage change from 0?",
      answer:
        "Because you would be dividing by zero. Going from 0 to 50 is an increase of 50, but no percentage describes it.",
    },
    {
      question: "What is the percentage of 450 out of 600?",
      answer:
        "75%. Choose “One number as a % of another” and enter 450 and 600.",
    },
  ],
});
