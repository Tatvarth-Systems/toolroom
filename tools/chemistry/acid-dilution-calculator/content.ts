import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the acid or alkali. The usual strength and density are filled in.",
    "Compare them with the label of your bottle and change them if they differ.",
    "Enter the strength you want in N, M or percent, and the final volume.",
    "Put water in the flask first, then add the amount shown, slowly and with stirring.",
  ],
  sections: [
    {
      heading: "From percent and density to molarity",
      paragraphs: [
        "A bottle of hydrochloric acid says 37% and 1.18 g/mL, but a recipe asks for 0.1 N. The two figures on the label are enough to get there. One litre of the acid weighs 1,180 g, of which 37% is HCl, so 436.6 g. Divided by 36.46 g/mol that is 11.98 mol in a litre.",
        "For one litre of 0.1 N you need 0.1 mol, and 0.1 ÷ 11.98 of a litre is 8.35 mL.",
      ],
      formula: [
        "Molarity = Percent × Density × 10 ÷ Molar mass",
        "Volume to take = Molarity you want × Final volume ÷ Molarity of the bottle",
      ],
    },
    {
      heading: "Strength of common bottles",
      paragraphs: [
        "The table uses typical labels. Suppliers sell other grades too, such as 35% hydrochloric acid or 25% ammonia, so check yours. Sulphuric acid gives two hydrogen ions and phosphoric acid up to three, which makes their normality higher than their molarity.",
      ],
      table: {
        caption: "Molarity and the volume for 1 L of 1 N solution",
        head: [
          "Bottle",
          "Percent and density",
          "Molarity",
          "mL for 1 L of 1 N",
        ],
        rows: [
          ["Hydrochloric acid", "37%, 1.18", "11.98 M", "83.5"],
          ["Sulfuric acid", "98%, 1.84", "18.39 M", "27.2"],
          ["Nitric acid", "70%, 1.41", "15.66 M", "63.8"],
          ["Phosphoric acid", "85%, 1.70", "14.75 M", "22.6"],
          ["Acetic acid, glacial", "99.7%, 1.05", "17.43 M", "57.4"],
          ["Perchloric acid", "70%, 1.67", "11.64 M", "85.9"],
          ["Ammonia solution", "28%, 0.90", "14.80 M", "67.6"],
          ["Caustic soda lye", "50%, 1.53", "19.13 M", "52.3"],
          ["Caustic potash lye", "45%, 1.45", "11.63 M", "86.0"],
        ],
      },
    },
    {
      heading: "Why the acid goes into the water",
      paragraphs: [
        "Strong acids give off a lot of heat when they meet water, sulfuric acid most of all. If you pour water onto it, the water stays on top, boils at once and throws acid out of the flask. If you pour the acid into plenty of water, the heat spreads and the acid sinks and mixes.",
        "Use cold water, add in small portions and stir. Let the flask cool before you fill up to the mark, because a warm solution takes more space and would end up too strong. Caustic lye and pellets get hot as well and deserve the same care. Never mix an acid with a cleaning product that holds chlorine, as this sets free a toxic gas.",
      ],
    },
    {
      heading: "Percent by weight or by volume",
      paragraphs: [
        "The percent on an acid bottle means grams in 100 g. A recipe for a 10% solution can also mean grams in 100 mL, written w/v. Both are offered here. For w/w the page works with a total weight and tells you how much water to weigh.",
      ],
    },
  ],
  useCases: [
    "QC labs that prepare 0.1 N hydrochloric or sulfuric acid for titrations.",
    "Plants that thin 50% caustic soda lye to a working strength for cleaning or neutralising.",
    "Water labs that make dilute nitric acid to preserve samples for metals.",
    "Chemistry students who learn to read an acid label.",
  ],
  faq: [
    {
      question: "How much 37% HCl makes 1 litre of 1 N?",
      answer:
        "About 83.5 mL at a density of 1.18 g/mL. For 0.1 N it is 8.35 mL. Hydrochloric acid loses gas when it is opened, so an old bottle can be weaker.",
    },
    {
      question: "How do I prepare 0.1 N sulphuric acid from 98%?",
      answer:
        "Take 2.72 mL of the acid and add it slowly to about half a litre of cold water. Let it cool and fill up to one litre. This solution is 0.05 M, because each molecule gives two hydrogen ions.",
    },
    {
      question: "Is the solution exact enough for titration?",
      answer:
        "Not by itself. The label is only roughly right, so standardise the solution, for example hydrochloric acid against dried sodium carbonate, and use the factor you find.",
    },
    {
      question: "Why isn't hydrofluoric acid in the list?",
      answer:
        "It is far more dangerous than the others, even when dilute. It needs special training, equipment and calcium gluconate at hand. Follow your own approved procedure for it.",
    },
  ],
});
