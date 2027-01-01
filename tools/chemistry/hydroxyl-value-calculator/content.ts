import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the strength of the alkali and the mL that the blank used.",
    "Enter the weight of each sample and the alkali it used.",
    "Add the acid value of the resin, so that its free acid is not lost.",
    "Read the hydroxyl value, the equivalent weight and the molar mass.",
    "Switch to Isocyanate needed to turn the value into a mixing ratio.",
  ],
  sections: [
    {
      heading: "What the hydroxyl value measures",
      paragraphs: [
        "It counts the OH groups of a polyol, resin or fat, written as milligrams of KOH for one gram. The sample reacts with a known amount of an anhydride, such as acetic or phthalic anhydride. Water then splits what is left, and the acid is titrated. The more OH groups there are, the less alkali the sample uses compared with the blank.",
        "Free acid in the resin is titrated as well and makes the result too low. That is why the acid value is added. Measure it first with the [acid value calculator](/tools/acid-value-calculator). ASTM D4274, E222 and IS 548 describe the test for different products.",
      ],
      formula: [
        "Hydroxyl value = (Blank − Sample) × N × 56.1 ÷ Weight (g) + Acid value",
        "Equivalent weight = 56,100 ÷ Hydroxyl value",
        "Molar mass = Equivalent weight × OH groups in each molecule",
      ],
    },
    {
      heading: "Hydroxyl value and equivalent weight",
      paragraphs: [
        "A high value means short chains and a hard, tightly linked product. A low value means long chains and a soft one. The last column shows a polymeric MDI with 31% NCO at index 100, without water.",
      ],
      table: {
        caption: "Polyols from soft to hard",
        head: [
          "OH value",
          "Equivalent weight",
          "OH by weight",
          "MDI for 100 parts",
        ],
        rows: [
          ["28", "2004", "0.85%", "6.8"],
          ["56", "1002", "1.70%", "13.5"],
          ["112", "501", "3.40%", "27.1"],
          ["168", "334", "5.09%", "40.6"],
          ["280", "200", "8.49%", "67.7"],
          ["400", "140", "12.13%", "96.6"],
          ["560", "100", "16.98%", "135.3"],
        ],
      },
    },
    {
      heading: "From OH value to isocyanate",
      paragraphs: [
        "One NCO group reacts with one OH group. The calculator adds up the OH and acid groups in 100 parts of polyol and multiplies by the equivalent weight of the isocyanate, which is 4,202 divided by its NCO content. The index then sets the excess: 105 means 5% more than the exact amount.",
        "Water counts double. It weighs only 9 g for each reactive group, so 1 part of water uses up as much isocyanate as 11 parts of a polyol with an OH value of 560. Even damp fillers and pigments shift the ratio. Some data sheets give an OH value that already includes the water; then leave the water field empty.",
      ],
    },
    {
      heading: "Common reasons for a wrong value",
      paragraphs: [
        "Water in the sample uses up anhydride, so too little may be left for the OH groups and the value reads too low. Too large a sample leaves too little reagent; methods want a good excess, so repeat with less if the sample used up most of the blank. Old reagent changes the blank, which is why it runs beside every series.",
        "Take the NCO content from the certificate of the drum, as it falls when moisture gets in. For epoxy systems, use the [epoxy hardener ratio calculator](/tools/epoxy-hardener-ratio-calculator) instead.",
      ],
    },
  ],
  useCases: [
    "Polyol and alkyd resin plants that release a batch by its OH value.",
    "Foam and coating makers who adjust the isocyanate to a new lot.",
    "Labs that check castor oil, with a usual value of 160 to 168.",
    "Research teams that estimate the molar mass of a new polyester diol.",
  ],
  faq: [
    {
      question: "How do I get the equivalent weight from the OH value?",
      answer:
        "Divide 56,100 by the hydroxyl value. A polyol with an OH value of 112 has an equivalent weight of 501 g. Times two OH groups, that is a molar mass of about 1,000.",
    },
    {
      question: "How do I turn the OH value into percent?",
      answer:
        "Divide by 33. An OH value of 330 is about 10% hydroxyl groups by weight. The exact factor is 17.007 over 561.",
    },
    {
      question: "Which index should I use?",
      answer:
        "Your formulation or the supplier sets it. Coatings and elastomers usually stay close to 100 to 105, while many rigid foams run higher. The index is a design choice, not a result.",
    },
    {
      question: "Can the hydroxyl value be negative?",
      answer:
        "Not in reality. If the sample uses more alkali than the blank, it holds acid that you haven't corrected for, or the two readings are swapped.",
    },
  ],
});
