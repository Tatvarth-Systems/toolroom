import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a lab titration or the alkali for a soap recipe.",
    "For the lab, enter the strength of the acid, the blank and the reading of each sample.",
    "For soap, add each oil with its weight. Change the SAP value if your supplier gives one.",
    "Pick NaOH for bars or KOH for liquid soap, and enter the purity from the label.",
    "Read the alkali and the water to weigh, and follow the safety steps.",
  ],
  sections: [
    {
      heading: "What the saponification value tells you",
      paragraphs: [
        "It is the milligrams of KOH that turn one gram of fat fully into soap. Fats with short chains hold more molecules in each gram, so they need more. That is why coconut oil stands near 256 and mustard oil near 176. A value outside the usual range points to a mix-up, a blend or mineral oil in the sample.",
        "In the lab the fat is boiled with a known excess of KOH in alcohol. What is left over is titrated with acid, and the blank shows how much there was at the start. The [acid value](/tools/acid-value-calculator) counts only the free acids. Take it away from the saponification value and you get the ester value.",
      ],
      formula: [
        "Saponification value = (Blank − Sample) × N × 56.1 ÷ Weight (g)",
        "Ester value = Saponification value − Acid value",
        "NaOH for soap (g) = Oil (g) × SAP value ÷ 1000 × 39.997 ÷ 56.106",
      ],
    },
    {
      heading: "SAP values and lye for common oils",
      paragraphs: [
        "The ranges come from the Codex standards for vegetable and olive oils, and from the JECFA monograph for castor oil. The alkali is for 1 kg of oil at the middle of the range, pure and without superfat.",
      ],
      table: {
        caption: "Alkali to turn 1 kg of oil into soap",
        head: ["Oil", "SAP value", "NaOH", "KOH"],
        rows: [
          ["Coconut oil", "248–265", "182.9 g", "256.5 g"],
          ["Palm kernel oil", "230–254", "172.5 g", "242.0 g"],
          ["Palm oil", "190–209", "142.2 g", "199.5 g"],
          ["Soya bean oil", "189–195", "136.9 g", "192.0 g"],
          ["Groundnut oil", "187–196", "136.5 g", "191.5 g"],
          ["Sunflower oil", "188–194", "136.2 g", "191.0 g"],
          ["Sesame oil", "186–195", "135.8 g", "190.5 g"],
          ["Olive oil", "184–196", "135.4 g", "190.0 g"],
          ["Rice bran oil", "180–199", "135.1 g", "189.5 g"],
          ["Castor oil", "176–185", "128.7 g", "180.5 g"],
          ["Mustard oil", "168–184", "125.5 g", "176.0 g"],
        ],
      },
    },
    {
      heading: "Superfat, purity and water",
      paragraphs: [
        "Superfat is the share of the oil that you leave unsaponified on purpose. Five percent is common for bars. It makes up for an oil whose real value is lower than the table says. Without it, a small error leaves free alkali in the soap, and that burns skin.",
        "Potash flakes often hold only about 90% KOH, the rest being water. Caustic soda is close to pure when fresh but draws moisture from the air. The calculator divides by the purity, so the weight it shows is what goes on the scale. A lye of 30% is easy to work with; much stronger ones thicken the soap fast.",
      ],
    },
    {
      heading: "Working safely with lye",
      paragraphs: [
        "Dissolving caustic soda heats water close to boiling. Add the alkali to cold water, in small amounts, and never pour water on the alkali, as it can spit. Keep children and pets out of the room. Rinse a splash with plenty of running water straight away, and see a doctor at once if it reached an eye.",
        "Test a finished batch before anyone uses it. Handmade soap needs weeks to cure, and a soap for sale has to meet the cosmetics rules of your country.",
      ],
    },
  ],
  useCases: [
    "QC labs that check the identity of an incoming oil or fat.",
    "Small soap makers who change the oils of a recipe.",
    "Students who work out the average molar mass of a triglyceride.",
    "Plants that calculate caustic soda for a full kettle.",
  ],
  faq: [
    {
      question: "How do I convert a KOH value to NaOH?",
      answer:
        "Divide by 1.403, the ratio of the molar masses 56.106 and 39.997. An oil that needs 190 mg of KOH for each gram needs 135.4 mg of NaOH.",
    },
    {
      question: "Why do two charts give different SAP values?",
      answer:
        "Oils are natural products and differ with variety, harvest and refining. A chart shows one point in a range. Your supplier's certificate for the batch is the best source.",
    },
    {
      question: "Does the calculator work for beeswax or lanolin?",
      answer:
        "Choose another oil or fat and type the value. Waxes are not triglycerides and saponify only in part, so the average molar mass doesn't apply to them.",
    },
    {
      question: "Why is the blank larger than the sample?",
      answer:
        "The blank still has all of its KOH, so it takes more acid. The sample has used some for making soap. If your sample took more acid, the readings are probably swapped.",
    },
  ],
});
