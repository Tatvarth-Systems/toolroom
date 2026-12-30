import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the figure and choose the unit it is in.",
    "Choose the unit you want. The table below shows all the others at the same time.",
    "Enter the dissolved substance when moles are involved, as in M, N or meq/L.",
    "Change the density if the solution isn't thin and watery.",
  ],
  sections: [
    {
      heading: "Three families of units",
      paragraphs: [
        "Some units count grams in a volume: g/L, mg/L and percent w/v. Others compare weight with weight: percent w/w, ppm and ppb. The third family counts particles: molarity, normality, molality and mole fraction.",
        "Inside a family you only move the decimal point. Between families you need more facts. The density leads from volume to weight, and the molar mass leads from grams to moles.",
      ],
      formula: [
        "g/L = Percent w/w × Density (g/mL) × 10",
        "mol/L = g/L ÷ Molar mass",
        "meq/L = mmol/L × Charge",
      ],
    },
    {
      heading: "When ppm equals mg/L, and when not",
      paragraphs: [
        "One litre of dilute water weighs one kilogram, so 1 mg in a litre is also 1 mg in a kilogram, or one part in a million. That is why water reports use both terms for the same thing.",
        "In heavier or lighter liquids the two drift apart. In concentrated hydrochloric acid with a density of 1.18 g/mL, 100 ppm by weight are 118 mg/L. In petrol with a density of 0.74 g/mL they are only 74 mg/L. Gases are different again: there, ppm usually counts volumes, which this page doesn't cover.",
      ],
    },
    {
      heading: "Quick figures to remember",
      paragraphs: ["All rows are for solutions with a density of 1 g/mL."],
      table: {
        caption: "The same strength in several units",
        head: ["Percent", "g/L", "mg/L or ppm"],
        rows: [
          ["1%", "10", "10,000"],
          ["0.1%", "1", "1,000"],
          ["0.01%", "0.1", "100"],
          ["0.0001%", "0.001", "1"],
        ],
      },
    },
    {
      heading: "Worked example: saline",
      paragraphs: [
        "Saline has 0.9 g of sodium chloride in 100 mL, so 0.9% w/v or 9 g/L. Divided by 58.44 g/mol that makes 0.154 mol/L, or 154 mM. As sodium and chloride each carry one charge, it is also 154 meq/L of each.",
        "Calcium shows why the charge matters. Hardness of 100 mg/L as calcium carbonate is about 1 mmol/L, but 2 meq/L, because calcium has two charges. Water labs use meq/L for this reason: in a sound analysis, the positive and negative ions add up to nearly the same figure.",
      ],
    },
  ],
  useCases: [
    "Water analysts who turn mg/L into meq/L or mmol/L for a report.",
    "QC teams that compare a limit in ppm with an instrument result in µg/mL.",
    "Purchasing and sales staff who read a specification in another unit than their own.",
    "Students who check their homework on percent, ppm and molarity.",
  ],
  faq: [
    {
      question: "How do I convert ppm to percent?",
      answer:
        "Divide by 10,000. So 500 ppm are 0.05%, and 1% is 10,000 ppm. Both have to be by weight, or both by volume.",
    },
    {
      question: "What is the difference between w/w and w/v?",
      answer:
        "w/w means grams in 100 g of the mixture, w/v grams in 100 mL. For thin water solutions they are almost equal. For 98% sulfuric acid, w/v would be about 180%, so the label uses w/w.",
    },
    {
      question: "Which density do I enter?",
      answer:
        "The density of the finished solution, not of the substance or the solvent. You find it on the label, on the certificate of analysis, or by weighing a known volume.",
    },
    {
      question: "Why is a unit missing from the table?",
      answer:
        "Moles need a molar mass. If the box for the substance is empty, only the units by weight and volume are shown.",
    },
  ],
});
