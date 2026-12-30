import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose whether you test a sample or standardise the titrant, then pick the titration.",
    "Enter the strength of the titrant from its label, in N or M.",
    "Type the weight or volume of each sample with its burette reading. Add rows for repeats.",
    "Add the blank and the dilution, if there were any.",
    "Read the mean and the RSD, and check a single reading in the steps below.",
  ],
  sections: [
    {
      heading: "The sum behind every titration",
      paragraphs: [
        "At the end point, the equivalents of titrant match the equivalents of what you look for. The volume and the strength of the titrant tell how many there were. The equivalent weight turns them into grams, and the size of the sample turns grams into a percentage.",
        "The equivalent weight is the molar mass divided by the hydrogen ions or electrons that one molecule brings into this reaction. The page fills it in for common titrations. For others, choose “Another titration”.",
      ],
      formula: [
        "Percent = (Titre − Blank) × Normality × Equivalent weight ÷ (10 × Sample in g)",
        "Normality of the titrant = Standard in g × 1000 ÷ (Equivalent weight × mL)",
      ],
    },
    {
      heading: "What 1 mL of 0.1 N stands for",
      paragraphs: [
        "Many methods print a factor such as “each mL of 0.1 N is equivalent to 4.000 mg of NaOH”. You can use this table to compare the sum with your method.",
      ],
      table: {
        caption: "Milligrams for each mL of 0.1 N titrant",
        head: ["Substance", "Titrated with", "Equivalent weight", "mg per mL"],
        rows: [
          ["Sodium hydroxide", "HCl", "40.00", "4.000"],
          ["Sodium carbonate", "HCl", "52.99", "5.299"],
          ["Acetic acid", "NaOH", "60.05", "6.005"],
          ["Sulfuric acid", "NaOH", "49.04", "4.904"],
          ["Hydrochloric acid", "NaOH", "36.46", "3.646"],
          ["Chloride", "AgNO₃", "35.45", "3.545"],
          ["Available chlorine", "Na₂S₂O₃", "35.45", "3.545"],
          ["Oxalic acid", "KMnO₄", "45.02", "4.502"],
        ],
      },
    },
    {
      heading: "Blank and back titration",
      paragraphs: [
        "A blank is the same titration without the sample. It shows how much titrant the solvent and the indicator use by themselves, and that amount is taken off.",
        "In a back titration you add a known excess of reagent, let it react, and titrate what is left. More substance in the sample means less titrant, so here the sample is taken off the blank. Saponification value and many tests on antacids or insoluble carbonates work in this way.",
      ],
    },
    {
      heading: "Good repeats",
      paragraphs: [
        "Three readings say more than one. The relative standard deviation (RSD) shows how far they spread. Your method sets the limit; for a careful manual titration, a few tenths of a percent are common. If one reading stands out, look for a reason such as an air bubble in the burette tip before you leave it out.",
        "Standardise the titrant on a schedule. Caustic soda takes up carbon dioxide from the air, thiosulfate and permanganate decompose slowly, and an old label value goes straight into every result.",
      ],
    },
  ],
  useCases: [
    "QC labs that check the purity of acids, alkalis and salts from a supplier.",
    "Plant chemists who follow the strength of a bath or a scrubber liquid.",
    "Labs that standardise their 0.1 N solutions each week.",
    "Students who write up a practical and want to see each step.",
  ],
  faq: [
    {
      question: "Do I enter normality or molarity?",
      answer:
        "Either one. Pick the unit next to the strength. With M, the page multiplies by the equivalents of the titrant, which is 5 for permanganate and 6 for dichromate.",
    },
    {
      question: "What do I enter as dilution?",
      answer:
        "The volume of the flask divided by the part you titrated. If you dissolved the sample to 250 mL and took 25 mL, enter 10. Leave it empty if you titrated all of it.",
    },
    {
      question: "How do I standardise 0.1 N NaOH with KHP?",
      answer:
        "Dry the KHP as your method says, weigh about 0.5 g exactly, dissolve it in water without carbon dioxide and titrate with phenolphthalein. Here, 0.5105 g needs 25.0 mL if the alkali is exactly 0.1 N.",
    },
    {
      question: "Why is my result above 100%?",
      answer:
        "Often the titrant is weaker than its label, the dilution is wrong, or something else reacts as well. Soda in caustic soda is one example, as it also uses acid.",
    },
  ],
});
