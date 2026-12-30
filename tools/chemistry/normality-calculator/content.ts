import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick the substance together with the reaction you use it for, or choose “Another substance” and enter its factor.",
    "Enter the normality, such as 0.1 for an N/10 solution, and the final volume.",
    "Add the purity if the label shows less than 100%.",
    "Read the grams to weigh and the equivalent weight.",
    "To convert between N and M, switch the choice at the top.",
  ],
  sections: [
    {
      heading: "Normality counts what reacts",
      paragraphs: [
        "A mole of sulfuric acid neutralises twice as much alkali as a mole of hydrochloric acid. Normality takes this into account: it counts equivalents per litre, the hydrogen ions or electrons that really take part. Equal volumes of solutions with the same normality react exactly with each other, and that makes titration sums very short.",
        "The number of equivalents in one mole is called the n-factor or valence factor. Divide the molar mass by it and you get the equivalent weight.",
      ],
      formula: [
        "Equivalent weight = Molar mass ÷ Factor",
        "Grams = Normality × Volume (L) × Equivalent weight",
        "Normality = Molarity × Factor",
      ],
    },
    {
      heading: "Grams for one litre of 0.1 N",
      paragraphs: [
        "These are pure substances. For N/50 divide by five, for 1 N multiply by ten.",
      ],
      table: {
        caption: "Common N/10 solutions",
        head: ["Substance", "Factor", "Equivalent weight", "Grams for 1 L"],
        rows: [
          ["Potassium dichromate, in acid", "6", "49.03", "4.903"],
          ["Potassium permanganate, in acid", "5", "31.61", "3.161"],
          ["Sodium thiosulfate pentahydrate", "1", "248.17", "24.817"],
          ["Oxalic acid dihydrate", "2", "63.03", "6.303"],
          ["Sodium carbonate, to CO₂", "2", "52.99", "5.299"],
          ["Potassium hydrogen phthalate", "1", "204.22", "20.422"],
          ["Ferrous ammonium sulfate (Mohr's salt)", "1", "392.13", "39.213"],
          ["Silver nitrate", "1", "169.87", "16.987"],
          ["Sodium hydroxide", "1", "40.00", "4.000"],
        ],
      },
    },
    {
      heading: "The same substance can have two factors",
      paragraphs: [
        "Permanganate takes five electrons in acid and becomes colourless. In neutral solution it takes only three and leaves brown manganese dioxide. A solution labelled 0.1 N for the first reaction is therefore only 0.06 N for the second.",
        "Sodium carbonate behaves in a similar way. Titrated to the end with methyl orange it takes two hydrogen ions, with phenolphthalein only one. This is why a label should say what the normality refers to. If you take over a solution from a colleague, ask for which titration it was made, or work with its molarity, which is always clear.",
      ],
    },
    {
      heading: "Normality today",
      paragraphs: [
        "Many Indian labs, water methods and older pharmacopoeia texts still work with N/10 and N/50. Newer standards and most journals ask for molarity, because it needs no reaction to be defined. Both describe the same bottle, so nothing has to be made again when a method changes over. Only the label and the formula in the worksheet change. If you report to both worlds, write both, such as 0.1 N (0.0167 M) potassium dichromate.",
      ],
    },
  ],
  useCases: [
    "Water labs that prepare dichromate and Mohr's salt for the COD test.",
    "QC chemists who translate an old method in N into a new one in M.",
    "Pharmacy and chemistry students who practise equivalent weights.",
    "Plant labs that make up N/10 alkali for acidity tests.",
  ],
  faq: [
    {
      question: "How do I convert normality to molarity?",
      answer:
        "Divide by the factor. 0.1 N sulfuric acid is 0.05 M, because each molecule gives two hydrogen ions. For hydrochloric acid and caustic soda the two numbers are the same.",
    },
    {
      question: "What does N/10 mean?",
      answer:
        "A tenth of a normal solution, so 0.1 N. It is also called decinormal. N/50 is 0.02 N and N/100 is 0.01 N.",
    },
    {
      question: "How do I find the factor of a substance?",
      answer:
        "For acids and bases, count the hydrogen ions that one molecule gives or takes in your titration. For redox reactions, count the electrons in the balanced half reaction. For salts, use the total positive charge.",
    },
    {
      question: "Which of these need to be standardised?",
      answer:
        "Dichromate, KHP and dried sodium carbonate can be weighed as primary standards. Permanganate, thiosulfate, sodium hydroxide and Mohr's salt change or aren't pure enough, so check their strength before use.",
    },
  ],
});
