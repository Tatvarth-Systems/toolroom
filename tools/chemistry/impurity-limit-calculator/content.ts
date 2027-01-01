import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose nitrosamines, residual solvents or any daily limit.",
    "Enter the highest daily dose from the product information.",
    "Pick the acceptable intake or the solvent.",
    "Add what your lab found to see it as a share of the limit.",
    "For several nitrosamines, check that their shares add up to no more than 100%.",
  ],
  sections: [
    {
      heading: "From a daily intake to a limit in ppm",
      paragraphs: [
        "Authorities limit how much of an impurity a patient may take in a day. A lab measures how much is in the drug. The daily dose links the two: the larger the dose, the lower the limit in ppm. A nitrosamine at 100 ppb can be fine in a 10 mg tablet and far too much in a drug taken at 2 g a day.",
      ],
      formula: [
        "Nitrosamine limit in ppm = Acceptable intake in ng ÷ Daily dose in mg",
        "Solvent limit in ppm = 1000 × Permitted exposure in mg ÷ Daily amount in g",
      ],
      table: {
        caption: "Nitrosamine limits in ppm by daily dose",
        head: [
          "Acceptable intake a day",
          "10 mg",
          "100 mg",
          "500 mg",
          "1000 mg",
        ],
        rows: [
          ["NDMA, 96 ng", "9.6", "0.96", "0.192", "0.096"],
          ["NDEA, 26.5 ng", "2.65", "0.265", "0.053", "0.0265"],
          ["Category 1, EMA, 18 ng", "1.8", "0.18", "0.036", "0.018"],
          ["Category 2, 100 ng", "10", "1", "0.2", "0.1"],
          ["Category 3, 400 ng", "40", "4", "0.8", "0.4"],
          ["Category 4 or 5, 1500 ng", "150", "15", "3", "1.5"],
        ],
      },
    },
    {
      heading: "Which acceptable intake applies",
      paragraphs: [
        "Look for your nitrosamine by name first, in Appendix 1 of the EMA questions and answers or in FDA's list. Both are updated often. Only if it isn't there does the potency category (CPCA) count, which follows from the structure. For category 1 the agencies differ: EMA uses 18 ng and FDA 26.5 ng.",
        "Since autumn 2026 both agencies accept higher intakes for treatments of up to 10 years, with factors of 80, 13.3 and 6.67, which EMA rounds to 6.7. FDA doesn't recommend this for interim limits, and the use must fit the approved treatment. Agree on it with the authority before you change a specification.",
      ],
    },
    {
      heading: "Several nitrosamines in one product",
      paragraphs: [
        "EMA describes two ways. Either all of them together stay below the limit of the most potent one, or each is taken as a share of its own limit and the shares add up to no more than 100%. This page does the second sum. Those below 10% of their own limit may be left out.",
      ],
    },
    {
      heading: "Residual solvents by ICH Q3C",
      paragraphs: [
        "The guideline sorts solvents into classes. Class 1 should be avoided, class 2 has a permitted daily exposure, and class 3 may be present up to 0.5% without further reason. The fixed limits assume 10 g of product a day and always hold below that. If one ingredient is above its limit, you can add up the whole day's dose instead.",
      ],
      table: {
        caption: "Limits of common solvents, ICH Q3C(R9)",
        head: ["Solvent", "Class", "Exposure a day", "Fixed limit"],
        rows: [
          ["Benzene", "1", "–", "2 ppm"],
          ["Acetonitrile", "2", "4.1 mg", "410 ppm"],
          ["Dichloromethane", "2", "6 mg", "600 ppm"],
          ["Hexane", "2", "2.9 mg", "290 ppm"],
          ["Methanol", "2", "30 mg", "3000 ppm"],
          ["Tetrahydrofuran", "2", "7.2 mg", "720 ppm"],
          ["Toluene", "2", "8.9 mg", "890 ppm"],
          ["Ethanol", "3", "50 mg", "5000 ppm"],
        ],
      },
    },
    {
      heading: "Where the figures come from",
      paragraphs: [
        "The solvent table is from ICH Q3C(R9) of 2024. The nitrosamine figures are from revision 24 of EMA's questions and answers and its Appendix 2, read on 30 December 2026. FDA's figure for category 1 is from its own list of acceptable intakes, read a day later. To move between ppm, mg/L and percent, use the [concentration converter](/tools/concentration-converter).",
      ],
    },
  ],
  useCases: [
    "Regulatory and quality teams who set a limit for a specification.",
    "Labs that need to know how sensitive a new method must be.",
    "API makers who answer a customer's question about solvents.",
    "Students of pharmacy who learn ICH Q3C and M7.",
  ],
  faq: [
    {
      question: "What is the NDMA limit in ppm?",
      answer:
        "It depends on the dose. The acceptable intake is 96 ng a day, so for a drug taken at 300 mg a day the limit is 96 ÷ 300 = 0.32 ppm, or 320 ppb.",
    },
    {
      question: "How sensitive must my method be?",
      answer:
        "It must measure reliably at or below the limit. As nitrosamines below 10% of their limit need no specification, labs often aim for a quantitation limit of a tenth of it.",
    },
    {
      question: "Which dose do I use, the salt or the base?",
      answer:
        "For a limit in the finished product EMA usually means the active part, as the strength on the label states it. For a limit in the drug substance alone, use the salt or hydrate as it is.",
    },
    {
      question: "Is a result below the limit enough?",
      answer:
        "Not always. Authorities still expect you to find the source and to lower nitrosamines as far as you can. The calculation shows the limit, not whether your control strategy is accepted.",
    },
  ],
});
