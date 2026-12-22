import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose what you need: simplify a ratio, share an amount, or find a missing number.",
    "Type the ratio with colons, such as 4:6 or 1.5 : 2 : 3. Up to ten numbers work.",
    "To share an amount, enter the total as well. To find a missing number, leave one box blank.",
    "Read the answer and the working below it.",
  ],
  sections: [
    {
      heading: "Simplifying a ratio",
      paragraphs: [
        "A ratio compares amounts of the same kind. 12 boys to 18 girls is 12:18. Both divide by 6, so it is the same as 2:3, meaning two boys for every three girls.",
        "With decimals or fractions, first multiply everything until only whole numbers are left. 1.5 : 2 : 0.5 doubles to 3 : 4 : 1. Make sure both sides use the same unit before you begin: 50 cm to 2 m is 50:200, or 1:4, and not 50:2.",
      ],
    },
    {
      heading: "Sharing an amount",
      paragraphs: [
        "Three partners put in money in the ratio 3:4:1 and make a profit of ₹12,000. Add the parts to get 8, so one part is ₹1,500. Their shares are ₹4,500, ₹6,000 and ₹1,500.",
        "A common slip is to read 3:4 as three quarters. In a 3:4 split the first person gets 3 out of 7 parts, about 42.86%. The page shows each share as a percentage to make that plain.",
      ],
      formula: ["Share = Total × Part ÷ Sum of all parts"],
    },
    {
      heading: "Finding the missing number",
      paragraphs: [
        "If 2 kg of flour needs 3 eggs, how many does 10 kg need? Write it as 2 : 3 = 10 : ?. Multiply the two numbers beside the gap, 3 × 10, and divide by the one opposite, 2. The answer is 15.",
        "This works for map scales, recipes, currency and any two things that grow together. It does not work when one goes up as the other goes down. Twice as many painters take half the time, not double.",
      ],
      formula: ["a : b = c : d means a × d = b × c"],
    },
    {
      heading: "Ratios in building work",
      paragraphs: [
        "Concrete and mortar mixes are given as ratios by volume. A 1:2:4 mix is one part cement, two parts sand and four parts stone chips. Any container will do as the measure, as long as you use the same one each time.",
      ],
      table: {
        caption: "What common ratios mean as shares",
        head: ["Ratio", "First part", "Second part"],
        rows: [
          ["1:1", "50%", "50%"],
          ["1:2", "33.33%", "66.67%"],
          ["1:3", "25%", "75%"],
          ["2:3", "40%", "60%"],
          ["3:4", "42.86%", "57.14%"],
          ["1:4", "20%", "80%"],
        ],
      },
    },
  ],
  useCases: [
    "Splitting profit, rent or a bill between people who don't pay equally.",
    "Scaling a recipe or a paint mix.",
    "Reading distances from a map scale.",
    "Working through ratio and proportion problems for an exam.",
  ],
  faq: [
    {
      question: "What is 12:18 in simplest form?",
      answer: "2:3. Both numbers divide by 6.",
    },
    {
      question: "How do I divide 1,000 in the ratio 2:3?",
      answer:
        "Add the parts to get 5. One part is 200, so the shares are 400 and 600.",
    },
    {
      question: "Can a ratio have three or more numbers?",
      answer:
        "Yes. Type them all with colons, such as 1:2:4. The simplify and share options take up to ten.",
    },
    {
      question: "Is 2:3 the same as 2/3?",
      answer:
        "It depends what you compare. The first amount is 2/3 of the second, but it is only 2/5 of the total.",
    },
    {
      question: "Does the order of a ratio matter?",
      answer:
        "Yes. A cement to sand ratio of 1:4 is a strong mortar mix. Swap the numbers and you would use four times as much cement as sand.",
    },
  ],
});
