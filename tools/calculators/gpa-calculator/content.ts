import { defineContent } from "@/catalog/types";

import { GRADES } from "./logic";

export const content = defineContent({
  howTo: [
    "Choose College or High school.",
    "Enter each class with its credits and letter grade. In high school, pick the level too.",
    "In college, add your GPA and credits from before this term to see the new cumulative GPA.",
    "Add a target and the credits you still have to take to see the average you need.",
  ],
  sections: [
    {
      heading: "How a GPA is worked out",
      paragraphs: [
        "Each letter grade is worth a number of points. Multiply the points by the credits of the class, add everything up and divide by the credits. A 4-credit class moves your GPA four times as much as a 1-credit lab.",
        "Take a term with Calculus (4 credits, A-), Chemistry (4, B+), English (3, A), World History (3, B) and a lab (1, A). That is 14.8 + 13.2 + 12 + 9 + 4 = 53 quality points over 15 credits, a term GPA of 3.53.",
      ],
      formula: ["GPA = Sum of (Credits × Grade points) ÷ Credits"],
    },
    {
      heading: "Letter grades on the 4.0 scale",
      paragraphs: [
        "This is the scale most US colleges use. An A+ usually counts the same as an A. Some schools give it 4.3, and there is a box for that. Others skip plus and minus grades altogether. The catalog or registrar's page of your school has the final word.",
      ],
      table: {
        caption: "Points for each letter grade",
        head: ["Grade", "Points"],
        rows: GRADES.map(({ letter, points }) => [letter, points.toFixed(1)]),
      },
    },
    {
      heading: "Weighted and unweighted GPA in high school",
      paragraphs: [
        "An unweighted GPA treats every class alike and stops at 4.0. A weighted GPA gives extra points for harder classes, so it can go above 4.0. A common system adds 0.5 for honors and 1.0 for AP or IB, and that is what this page uses. Schools set their own bonuses, so yours may differ.",
        "With an A in AP Biology, a B in Honors English, an A, a B and an A- in regular classes, the unweighted GPA is 3.54 and the weighted one is 3.84. Many colleges work out the GPA again by their own rules, so don't worry if another school hands out bigger bonuses.",
      ],
    },
    {
      heading: "How fast can you raise a GPA?",
      paragraphs: [
        "The more credits you have, the slower the number moves. Someone with a 3.2 after 45 credits who then earns 3.53 over 15 credits ends up at 3.28. To graduate with 3.5 after 60 more credits, they would need an average of 3.72 from there. The same jump takes far less early in a degree.",
        "To see what one exam has to bring, use the [final exam calculator](/tools/final-grade-calculator). If your university uses a 10-point scale, use the [CGPA calculator](/tools/cgpa-calculator) instead.",
      ],
    },
  ],
  useCases: [
    "Checking your GPA before grades reach the transcript.",
    "Seeing if you can keep a scholarship that needs a 3.0 or 3.5.",
    "Comparing weighted and unweighted figures for college applications.",
    "Deciding whether a class is worth retaking.",
  ],
  faq: [
    {
      question: "Do pass/fail classes count in a GPA?",
      answer:
        "Usually not. A Pass gives you the credits without touching the GPA, though many schools do count a Fail as 0. Choose “P, W or I” to leave a class out.",
    },
    {
      question: "What happens to my GPA if I retake a class?",
      answer:
        "It depends on the school. Some replace the old grade, some average the two and some count both. If yours replaces it, enter only the new grade.",
    },
    {
      question: "Is a 3.5 GPA good?",
      answer:
        "It sits halfway between a B+ and an A-, roughly. College Board puts the average at about 3.0 in US high schools and 3.1 in colleges, so 3.5 is well above it.",
    },
    {
      question: "Can I convert a percentage or a foreign grade to a GPA?",
      answer:
        "Not reliably with a formula. US universities often ask for a credential evaluation or do their own. Send your original marks unless the form tells you how to convert them.",
    },
    {
      question: "Are my grades stored anywhere?",
      answer:
        "No. The sums run in your browser, and the grades are gone when you close the page.",
    },
  ],
});
