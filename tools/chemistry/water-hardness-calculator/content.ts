import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose what you have: calcium and magnesium from a report, an EDTA titration, or a hardness in another unit.",
    "Enter the figures. For a titration, add the blank and the strength of your EDTA.",
    "Add the alkalinity if you want to split temporary and permanent hardness.",
    "Read the total in mg/L as CaCO₃ and in five other units, with the class of the water.",
  ],
  sections: [
    {
      heading: "What the number means",
      paragraphs: [
        "Hard water carries dissolved calcium and magnesium. Both are counted together and written as if they were calcium carbonate, because then one number is enough. That is why a report says 229 mg/L as CaCO₃ although no chalk was weighed.",
        "The factors come from the molar masses. One milligram of calcium counts as 2.497 mg of calcium carbonate and one milligram of magnesium as 4.118 mg. IS 3025 (Part 21) prints 4.116 for magnesium, from a slightly older atomic weight. The difference is too small to matter.",
      ],
      formula: [
        "Hardness (mg/L as CaCO₃) = 2.497 × Ca + 4.118 × Mg",
        "Hardness (mg/L as CaCO₃) = EDTA (mL) × M × 100,086 ÷ Sample (mL)",
      ],
    },
    {
      heading: "Hardness by EDTA titration",
      paragraphs: [
        "EDTA grabs calcium and magnesium one to one. At pH 10, Eriochrome Black T turns from wine red to blue when both are taken up. With 0.01 M EDTA, each millilitre stands for 1 mg of calcium carbonate, so 11.45 mL for a 50 mL sample is 229 mg/L.",
        "A second titration above pH 12 finds calcium alone, because magnesium drops out as hydroxide. Take the same amount of sample and enter that reading too. The calculator then gives calcium and magnesium separately. To find the exact strength of your EDTA, use the [titration calculator](/tools/titration-calculator).",
      ],
    },
    {
      heading: "Hardness units side by side",
      paragraphs: [
        "Washing machines and dishwashers often ask for German degrees, water softeners for grains, and lab reports use mg/L. The classes in the results are those of the US Geological Survey: soft up to 60, moderately hard up to 120, hard up to 180 and very hard above.",
      ],
      table: {
        caption: "One hardness in different units",
        head: [
          "mg/L as CaCO₃",
          "°dH",
          "°fH",
          "°e (Clark)",
          "Grains per US gallon",
        ],
        rows: [
          ["50", "2.8", "5", "3.5", "2.9"],
          ["100", "5.6", "10", "7.0", "5.8"],
          ["150", "8.4", "15", "10.5", "8.8"],
          ["200", "11.2", "20", "14.0", "11.7"],
          ["300", "16.8", "30", "21.0", "17.5"],
          ["600", "33.6", "60", "42.1", "35.1"],
        ],
      },
    },
    {
      heading: "Temporary and permanent hardness",
      paragraphs: [
        "Boiling removes only the part that is bound to bicarbonate. It falls out as the white crust in a kettle. This temporary hardness can't be larger than the alkalinity, so the calculator takes the smaller of the two. What is left belongs to sulphate and chloride and stays in the water until a softener takes it out.",
        "Whether scale really forms also depends on pH and temperature. The [Langelier index](/tools/langelier-index-calculator) puts all of them together.",
      ],
    },
  ],
  useCases: [
    "Water labs that report total, calcium and magnesium hardness from two titrations.",
    "Boiler and cooling tower staff who check feed water against a limit.",
    "Households setting a softener or dishwasher that wants grains or German degrees.",
    "Chemistry classes doing the EDTA experiment.",
  ],
  faq: [
    {
      question: "How many ppm is one German degree?",
      answer:
        "17.85 mg/L as calcium carbonate. A German degree is defined as 10 mg of calcium oxide in a litre, so 10°dH is about 178 ppm.",
    },
    {
      question: "How do I convert grains to ppm?",
      answer:
        "Multiply grains per US gallon by 17.12. Ten grains make 171 ppm. An English degree uses the larger imperial gallon, so it is only 14.25 ppm.",
    },
    {
      question: "What hardness is allowed in drinking water in India?",
      answer:
        "IS 10500:2012 gives 200 mg/L as the acceptable limit and allows up to 600 mg/L where there is no other source. The limit is mostly about scale, soap and taste.",
    },
    {
      question: "Does iron count as hardness?",
      answer:
        "Strictly yes, like aluminium, zinc and other metals with more than one charge. In most drinking water they are too scarce to matter, so calcium and magnesium are enough.",
    },
  ],
});
