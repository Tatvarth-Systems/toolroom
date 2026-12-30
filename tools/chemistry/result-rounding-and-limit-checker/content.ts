import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your results with all the digits you have.",
    "Type the limits exactly as the specification writes them. 98.0 and 98 are not the same here.",
    "Choose the rounding rule of your standard.",
    "Choose a decision rule. For a guard band, enter the expanded uncertainty.",
    "Read pass or fail for each result in the table.",
  ],
  sections: [
    {
      heading: "Round first, then compare",
      paragraphs: [
        "A specification says “not less than 98.0%”, and your result is 97.96%. Pass or fail? Under the rounding method you first round the result to the decimal places of the limit. It becomes 98.0 and passes. Under the absolute method nothing is rounded, and 97.96 fails.",
        "Neither is wrong, but the rule has to be fixed before the test. ASTM E29 describes both methods and leaves the choice to each specification. The United States Pharmacopeia rounds.",
      ],
      table: {
        caption: "Limit 98.0% or more, 101.5% or less",
        head: ["Result", "Rounded", "Decision"],
        rows: [
          ["97.96", "98.0", "Pass"],
          ["97.95", "98.0", "Pass"],
          ["97.92", "97.9", "Fail"],
          ["101.46", "101.5", "Pass"],
          ["101.55", "101.6", "Fail"],
        ],
      },
    },
    {
      heading: "What happens to an exact 5",
      paragraphs: [
        "Pharmacopoeia rounding looks at one digit and raises on 5 or more, so 8.65 becomes 8.7. The Indian standard IS 2 and ASTM E29 make the last digit even when exactly 5 is dropped: 8.65 becomes 8.6, and 8.75 becomes 8.8. With 8.651 there is more than a 5 behind, so both give 8.7.",
        "Spreadsheets can surprise you, because computers can't store many decimals exactly. The checker works with the digits you type and has no such errors.",
      ],
    },
    {
      heading: "Counting the uncertainty",
      paragraphs: [
        "A result right at the limit could just as well lie beyond it. ISO/IEC 17025 asks labs to agree on a decision rule when they state conformity. The guide ILAC-G8 describes the common ones. A guard band moves the limits inwards. If it is as wide as the expanded uncertainty U, the risk of passing a bad product by error is below 2.5%.",
        "With the third rule, results near a limit are called conditional pass or conditional fail. Everybody then sees that the decision is close.",
      ],
      formula: [
        "Upper limit for a pass = Upper limit − Guard band",
        "Lower limit for a pass = Lower limit + Guard band",
      ],
    },
    {
      heading: "Round only once",
      paragraphs: [
        "Carry all digits to the end and round the final result. Rounding in steps shifts figures: 97.948 to 97.95 and then to 98.0 turns a fail into a pass. Also average the raw figures first and round the mean afterwards, unless your method says otherwise.",
      ],
    },
  ],
  useCases: [
    "QC teams that release batches against a specification.",
    "Test labs that print pass or fail on a report under ISO/IEC 17025.",
    "Reviewers who check whether a borderline result was rounded correctly.",
    "Buyers who compare a certificate with their own limit.",
  ],
  faq: [
    {
      question: "How many decimals should I round to?",
      answer:
        "As many as the limit shows. For a limit of 0.02% you round to two decimals, for 3 ppm to whole numbers. The page does this by itself, or you can set the places.",
    },
    {
      question: "Which rounding does India use?",
      answer:
        "Test methods of the Bureau of Indian Standards refer to IS 2, where an exact 5 goes to the even digit. For medicines, follow the pharmacopoeia that your specification names.",
    },
    {
      question: "Can I enter a result such as “<0.01”?",
      answer:
        "No, the checker needs a number. If your quantitation limit is below the specification limit, a result below it passes anyway.",
    },
    {
      question: "Is simple acceptance allowed?",
      answer:
        "Yes, if you and the customer agree on it. For a result exactly at the limit, the risk of a wrong pass is then up to 50%, so the uncertainty should be small compared with the tolerance.",
    },
  ],
});
