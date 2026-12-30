import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the true strength of your KOH or NaOH solution.",
    "Enter the weight of each sample and the alkali it used up to the end point.",
    "Add the blank, which is what the solvent uses on its own.",
    "Choose the fatty acid that your oil is reported in.",
    "Read the acid value and the free fatty acid. A limit from your specification turns it into pass or fail.",
  ],
  sections: [
    {
      heading: "Acid value, acid number, TAN and FFA",
      paragraphs: [
        "The acid value is the milligrams of KOH that neutralise the free acid in one gram of a sample. Paint and resin makers call it acid number, and for lubricants it is the total acid number or TAN. All of them come from the same sum. What differs is the solvent, the indicator and the end point.",
        "Edible oils are often reported as free fatty acid instead, as if all the acid were one single fatty acid. So a figure in percent means little without the name of that acid. The same palm oil shows 5% as palmitic acid and 5.5% as oleic acid.",
      ],
      formula: [
        "Acid value = (V − Blank) × N × 56.1 ÷ Weight (g)",
        "FFA (%) = Acid value × Molar mass of the fatty acid ÷ 561",
      ],
    },
    {
      heading: "Free fatty acid to acid value",
      paragraphs: [
        "Multiply by 1.99 for oleic acid, 2.19 for palmitic and 2.81 for lauric acid. The factors follow from the molar masses that IS 548 and the AOCS methods use.",
      ],
      table: {
        caption: "Acid value for a given FFA",
        head: ["FFA", "As oleic", "As palmitic", "As lauric"],
        rows: [
          ["0.1%", "0.20", "0.22", "0.28"],
          ["0.3%", "0.60", "0.66", "0.84"],
          ["0.5%", "0.99", "1.10", "1.40"],
          ["1%", "1.99", "2.19", "2.81"],
          ["2%", "3.98", "4.38", "5.61"],
          ["5%", "9.95", "10.96", "14.03"],
        ],
      },
    },
    {
      heading: "Usual limits for edible oils",
      paragraphs: [
        "The Codex standard for named vegetable oils (CXS 210) allows an acid value of 0.6 for refined oils and 4.0 for cold pressed and virgin oils. Virgin palm oil has its own limit of 5% FFA as palmitic acid. Extra virgin olive oil may hold 0.8% as oleic acid. National rules and buyers often ask for less, so enter the limit of your own contract.",
      ],
    },
    {
      heading: "Getting a sharp result",
      paragraphs: [
        "Neutralise the alcohol before use, or run a blank, because old alcohol contains acid too. IS 548 asks for a weight and a strength that keep the titration at or under 10 mL. For a refined oil that means a bigger sample and weaker alkali. Dark oils hide phenolphthalein; use alkali blue or a pH electrode.",
        "KOH in alcohol takes up carbon dioxide and changes with temperature, so standardise it often with the [titration calculator](/tools/titration-calculator). For petroleum follow ASTM D974 or D664, and keep to one of them, since a colour and an electrode don't stop at the same point. If two readings disagree, try the [replicate results checker](/tools/replicate-results-checker).",
      ],
    },
  ],
  useCases: [
    "Oil mills and refineries that pay by the FFA of each truck.",
    "Biodiesel makers who decide if an oil needs a pre-treatment with acid.",
    "Resin plants that follow a polyester cook by its acid number.",
    "Maintenance teams that watch the TAN of turbine and gear oil.",
  ],
  faq: [
    {
      question: "How do I convert FFA to acid value?",
      answer:
        "Multiply percent FFA as oleic acid by 1.99. For FFA as palmitic acid use 2.19 and as lauric acid 2.81. The calculator does it in both directions.",
    },
    {
      question: "Can I titrate with NaOH instead of KOH?",
      answer:
        "Yes, if you use its normality. One equivalent of either neutralises the same acid. The factor stays 56.1, because the result is always given in mg of KOH.",
    },
    {
      question: "How much caustic soda neutralises my oil?",
      answer:
        "The result shows the pure NaOH for a tonne. It equals 0.713 kg for each unit of acid value. Refineries add an excess on top, which depends on the oil and has to be found by trial.",
    },
    {
      question: "Why does the acid value of stored oil rise?",
      answer:
        "Water and enzymes split fat into glycerol and free fatty acid. Damp seeds, warm tanks and long storage speed it up. In lubricants, oxidation forms acids as the oil ages.",
    },
  ],
});
