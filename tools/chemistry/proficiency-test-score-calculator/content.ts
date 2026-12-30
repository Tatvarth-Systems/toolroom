import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your result and the assigned value from the report of the scheme.",
    "Enter σ, the standard deviation for the assessment. It may be stated as a figure or a percentage.",
    "Add the uncertainty of the assigned value and your own, if you have them.",
    "Read the score and what it means.",
  ],
  sections: [
    {
      heading: "What the scores tell you",
      paragraphs: [
        "In a proficiency test, many labs measure the same sample. The organiser then compares each result with the assigned value. The z score says how far off you are, counted in steps of σ, the spread that the scheme finds acceptable. A plus means too high and a minus too low.",
        "The scores differ in what they count besides the distance. ISO 13528 describes them all.",
      ],
      formula: [
        "z = (Result − Assigned value) ÷ σ",
        "z′ = (Result − Assigned value) ÷ √(σ² + u(assigned)²)",
        "Zeta = (Result − Assigned value) ÷ √(u(lab)² + u(assigned)²)",
        "En = (Result − Assigned value) ÷ √(U(lab)² + U(assigned)²)",
      ],
      table: {
        caption: "How scores are judged",
        head: ["Score", "z, z′ and zeta", "En"],
        rows: [
          ["Satisfactory", "2 or less", "1 or less"],
          ["Questionable", "Between 2 and 3", "–"],
          ["Unsatisfactory", "3 or more", "Above 1"],
        ],
      },
    },
    {
      heading: "Which score fits?",
      paragraphs: [
        "Test labs mostly get z scores. If the assigned value is itself uncertain, with u above about 0.3 σ, organisers often use z′ so that nobody is blamed for it. The page points this out.",
        "Zeta and En judge your result against the uncertainty that you claim. Zeta uses standard uncertainties and En expanded ones, so with k = 2 En is half of zeta. En is common in calibration. A good z with a poor zeta is a hint that your stated uncertainty is too small.",
      ],
    },
    {
      heading: "When no σ is given",
      paragraphs: [
        "Some comparisons between a few labs state none. The Horwitz function then gives an idea of the spread to expect. It was found by looking at thousands of trials, and it depends on the concentration alone: about 2% for a pure substance, 4% at 1% content and 16% at 1 ppm. Below 120 ppb and above 13.8% the page uses the changes suggested by Michael Thompson.",
        "It says nothing about your method in particular. Modern instruments often do better, and a scheme may set a tighter σ because the purpose calls for it.",
      ],
    },
    {
      heading: "After a poor score",
      paragraphs: [
        "Start with the simple things: unit, dilution, decimal point, sample swap. Then check the calibration standard and test what is left of the sample again. A score between 2 and 3 happens by chance in about 1 of 20 rounds even when all is well, but two in a row on the same side call for a closer look. Keep a record of the cause and of what you changed.",
      ],
    },
  ],
  useCases: [
    "Quality managers who check a scheme report or prepare for an audit.",
    "Labs that compare results with a partner lab and need an En number.",
    "Calibration labs in an interlaboratory comparison.",
    "Teams that follow their scores over several rounds.",
  ],
  faq: [
    {
      question: "Is a z score of 2.5 a failure?",
      answer:
        "Not yet. It's a warning, so look for a cause and watch the next round. From 3 on, a corrective action is expected.",
    },
    {
      question: "What does a negative score mean?",
      answer:
        "Your result is below the assigned value. For the verdict only the size counts, so −2.4 is judged like +2.4.",
    },
    {
      question: "My report states u and not U. What do I enter?",
      answer:
        "Enter twice the figure. The boxes expect the expanded uncertainty with k = 2, as most certificates state it.",
    },
    {
      question: "Is this the z score from statistics class?",
      answer:
        "The idea is the same, but here σ is set by the scheme for the purpose of the test. It needn't be the standard deviation of the results that came in.",
    },
  ],
});
