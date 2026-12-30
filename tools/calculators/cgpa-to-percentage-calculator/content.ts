import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose CGPA to %, or % to CGPA.",
    "Enter your figure. CGPA is read on a scale of 10.",
    "Pick the rule your university or board uses. If it isn't in the list, choose your own rule and type its figures.",
    "Read the answer, and compare it with the other common rules below it.",
  ],
  sections: [
    {
      heading: "There is no single formula",
      paragraphs: [
        "Many websites multiply every CGPA by 9.5. That is one rule, not the rule. CBSE published it in 2010 for the Class 10 grades it gave at the time. Universities set their own, and the results can be far apart. A CGPA of 8.2 is 82% under one rule and 74.5% under another.",
        "The right formula is the one your own university has published. Look on the back of your marksheet or transcript, in the examination regulations, or on the website of the controller of examinations.",
      ],
      table: {
        caption: "The same CGPA under four rules",
        head: ["Rule", "Used by", "CGPA 7", "CGPA 8.2"],
        rows: [
          ["CGPA × 9.5", "CBSE's old Class 10 grades", "66.5%", "77.9%"],
          [
            "CGPA × 10",
            "Anna University, VTU 2022 and 2025 schemes",
            "70%",
            "82%",
          ],
          [
            "(CGPA − 0.75) × 10",
            "VTU 2015, 2017 and 2018 schemes",
            "62.5%",
            "74.5%",
          ],
          ["(CGPA − 0.5) × 10", "JNTU Hyderabad", "65%", "77%"],
        ],
      },
    },
    {
      heading: "Your year of admission can matter",
      paragraphs: [
        "Universities change their rules. VTU took off 0.75 in its 2015, 2017 and 2018 schemes, and again in the draft of its 2021 regulations. Since the 2022 scheme it simply multiplies by 10, so two graduates of the same college may need different sums. We checked the rules listed here on the institutions' own websites in December 2026. Yours may have changed since, so confirm it before you rely on the result.",
      ],
    },
    {
      heading: "If your university adds a number",
      paragraphs: [
        "Some rules multiply by a figure and then add another. For these, choose My university's own rule. With 7.1 as the multiplier and 11 to add, a CGPA of 8 becomes 67.8%.",
      ],
      formula: ["Percentage = CGPA × Multiplier + Added marks"],
    },
    {
      heading: "What to write on a form",
      paragraphs: [
        "If a job or college form accepts CGPA, enter the CGPA as it is. If it insists on a percentage, use your university's rule and keep a copy of the page that states it. Employers may ask for a conversion certificate, which the university's examination office can issue.",
        "If your university says there is no conversion, tell the employer so and ask which method they accept. Never choose the formula that simply gives the highest figure. It is easy to check, and a wrong percentage can cost you an offer.",
      ],
    },
    {
      heading: "Going from percentage to CGPA",
      paragraphs: [
        "The same rule works backwards. With the 9.5 rule, 75% divided by 9.5 is a CGPA of 7.89. This is useful when an entry requirement is given as a percentage and you want to know the CGPA to aim for.",
      ],
      formula: ["CGPA = Percentage ÷ 9.5"],
    },
  ],
  useCases: [
    "Filling in a job or campus placement form that asks for a percentage.",
    "Checking if a CGPA meets a 60% cut-off.",
    "Comparing marksheets from two universities.",
    "Finding the CGPA that matches an entry requirement.",
  ],
  faq: [
    {
      question: "How do I convert CGPA to percentage?",
      answer:
        "Use your university's formula. Under the common 9.5 rule, multiply the CGPA by 9.5, so 8 becomes 76%.",
    },
    {
      question: "What percentage is 7.5 CGPA?",
      answer:
        "71.25% with the 9.5 rule, 75% with the ×10 rule and 67.5% with VTU's older rule.",
    },
    {
      question: "Why is CGPA multiplied by 9.5 and not 10?",
      answer:
        "CBSE chose 9.5 because the top grade covered marks from 91 to 100, and students in that band averaged about 95. Ten grade points then stand for 95 marks.",
    },
    {
      question: "Can I convert a 4-point GPA here?",
      answer:
        "Not with the listed rules, which are for a 10-point scale. Universities abroad usually ask for your original grades or an evaluation by an agency, not your own conversion.",
    },
    {
      question: "Is 6.5 CGPA first class?",
      answer:
        "It depends on the university. Many award first class from a CGPA of about 6 or 6.5, and the exact figure is in the regulations.",
    },
  ],
});
