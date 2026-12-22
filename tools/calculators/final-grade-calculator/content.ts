import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "If your marks simply add up, choose By marks. If the final counts for a share of the grade, choose By weightage.",
    "Enter what you have so far and your overall target.",
    "If the final has its own pass mark, add it as a percentage.",
    "Read what you need, and the figures for other targets below it.",
  ],
  sections: [
    {
      heading: "When marks add up",
      paragraphs: [
        "In many Indian universities a subject has 30 internal marks and 70 for the final. If you have 21 of 30 and want 60% overall, you need 60 of 100 in total. That leaves 39 of 70 in the final, or about 56% of the paper.",
      ],
      formula: ["Marks needed = Target % × Total marks − Marks you have"],
      table: {
        caption:
          "With 21 of 30 already, in a final out of 70 with a 35% pass mark",
        head: ["Overall target", "Needed in the final"],
        rows: [
          ["40%", "25, because of the pass mark"],
          ["50%", "29"],
          ["60%", "39"],
          ["70%", "49"],
          ["80%", "59"],
          ["90%", "69"],
        ],
      },
    },
    {
      heading: "The final's own pass mark",
      paragraphs: [
        "Good internals don't always save you. Many courses also ask for a minimum in the final itself. In the example, 19 marks would be enough for 40% overall. If the final has a pass mark of 35%, though, you need at least 25 of 70 whatever your internals are. Look in your regulations for the words “separate minimum” or “minimum in the end semester examination”.",
      ],
    },
    {
      heading: "When the final has a weight",
      paragraphs: [
        "Elsewhere, and in many schools, each part of the course counts for a percentage. Suppose you have 78% so far and the final counts for 40%. Your work to date is worth 78 × 0.6 = 46.8 points. To finish on 80 you need 33.2 more, and since the final is worth 40, that is 83% in the paper.",
        "The best you can still do is 86.8% overall, with full marks in the final. A target of 90 is out of reach, so your time may do more good in another subject.",
      ],
      formula: ["Final needed = (Target − Current × (1 − Weight)) ÷ Weight"],
    },
    {
      heading: "Using the answer well",
      paragraphs: [
        "Aim a few marks higher than the figure shown. Papers can be hard, marking varies, and a single mark short is still short. The marks are rounded up to whole numbers, because rounding down would leave you just under.",
        "Do this for every subject before you make a timetable. Give more hours to subjects where the marks needed are high but possible, and fewer to those you have nearly secured. If your target is a grade point average, find the grade you need in each subject with the [CGPA calculator](/tools/cgpa-calculator) first.",
      ],
    },
  ],
  useCases: [
    "Finding the least you need to pass a subject.",
    "Seeing if a distinction is still possible.",
    "Deciding which subject needs the most revision.",
    "Telling students where they stand before the exam.",
  ],
  faq: [
    {
      question: "How many marks do I need to pass?",
      answer:
        "Enter your internal marks, the pass percentage as the target and any separate pass mark for the final. The higher of the two results is what you need.",
    },
    {
      question: "What if my internals are scaled down?",
      answer:
        "Enter the scaled figure. If tests out of 50 are reduced to 20, a score of 40 becomes 16 out of 20.",
    },
    {
      question: "How do I add several assignments?",
      answer:
        "For the marks method, add them up. For the weightage method, find your average so far, weighting each part by its share.",
    },
    {
      question: "Does it include grace marks?",
      answer:
        "No. Grace marks are decided by the university after the exam, so don't plan around them.",
    },
    {
      question: "Can I use it for a practical and a theory paper?",
      answer:
        "Yes. Count the part that is finished under the marks you have, and the part still to come as the final.",
    },
  ],
});
