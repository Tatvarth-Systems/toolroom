import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Copy the ions from the report, and choose the form that each one is reported in.",
    "Leave a field empty if the lab didn't test for it.",
    "Add conductivity and measured TDS if you have them.",
    "See whether both sides balance within the limit for this kind of water.",
    "If they don't, start with the side that the check points to.",
  ],
  sections: [
    {
      heading: "Why both sides must be equal",
      paragraphs: [
        "Water carries no charge. The positive ions in it must therefore match the negative ones, whatever well or river it came from. If a report says otherwise, something was measured wrong, typed wrong or left out. No other check finds so many mistakes for so little work.",
        "To compare ions, turn mg/L into milliequivalents, which count charges. Then take the difference and divide it by the sum of both sides.",
      ],
      formula: [
        "meq/L = mg/L ÷ Equivalent weight",
        "Balance (%) = (Cations − Anions) ÷ (Cations + Anions) × 100",
      ],
    },
    {
      heading: "From mg/L to meq/L",
      paragraphs: [
        "The equivalent weight is the molar mass divided by the charge. Look closely at the form in your report. Nitrate as N and nitrate as NO₃ differ by a factor of 4.4, and mixing them up is a common reason for a bad balance.",
      ],
      table: {
        caption: "Equivalent weights of the main ions",
        head: ["Ion", "Reported", "mg for 1 meq"],
        rows: [
          ["Calcium", "as Ca", "20.04"],
          ["Magnesium", "as Mg", "12.15"],
          ["Sodium", "as Na", "22.99"],
          ["Potassium", "as K", "39.10"],
          ["Alkalinity", "as CaCO₃", "50.04"],
          ["Alkalinity", "as HCO₃", "61.02"],
          ["Chloride", "as Cl", "35.45"],
          ["Sulphate", "as SO₄", "48.03"],
          ["Nitrate", "as NO₃", "62.00"],
          ["Nitrate", "as N", "14.01"],
        ],
      },
    },
    {
      heading: "How much difference is allowed",
      paragraphs: [
        "The limits follow Standard Methods 1030 E and depend on the sum of the anions. Up to 3 meq/L, the sides may differ by 0.2 meq/L. From 3 to 10 meq/L, 2% is allowed, and above that 5%. These limits are meant for clean water. In wastewater many things aren't measured, and labs accept about 10% there.",
        "Conductivity is a second witness. In ordinary water each milliequivalent adds about 100 µS/cm, so both sums times 100 should come close to the reading. In salty water the ions get in each other's way, and the sums run ahead of the meter.",
      ],
    },
    {
      heading: "When it doesn't balance",
      paragraphs: [
        "First look for typing errors and wrong units. Then ask what was left out: ammonium in dirty water, iron in well water, organic acids near a landfill. Mud in the sample is another classic. Lime particles dissolve while alkalinity is titrated, and acid for the metals test sets free calcium that was never dissolved.",
        "Sodium by calculation is a trap. Some labs don't measure it but fill the gap between both sides with sodium. Such a report always balances perfectly and proves nothing.",
        "If the figures hold, go on to the [drinking water limits](/tools/drinking-water-standards-checker) or the [scaling index](/tools/langelier-index-calculator).",
      ],
    },
  ],
  useCases: [
    "Lab managers who review water reports before they go out.",
    "Geologists who check well data before they draw a map.",
    "RO and boiler consultants who get an analysis from a client.",
    "Students learning equivalents with a real example.",
  ],
  faq: [
    {
      question: "What does a negative ion balance mean?",
      answer:
        "The anions are larger than the cations. Either a positive ion is missing or too low, or alkalinity, chloride or sulphate came out too high.",
    },
    {
      question: "Does a good balance prove that the report is right?",
      answer:
        "No. Two errors can cancel out, and things without a charge, such as silica or pesticides, don't show at all. Neither do traces of metals like lead, because their charge is far too small.",
    },
    {
      question: "How is TDS worked out from the ions?",
      answer:
        "Add up all ions in mg/L, but count alkalinity as CaCO₃ only with 0.6 of its value. When water dries, part of the bicarbonate leaves as carbon dioxide and steam.",
    },
    {
      question: "Why is my measured TDS higher than the calculated one?",
      answer:
        "Weighing also catches silica, organic matter and some water that stays in the salts. A measured value that is lower than the calculated one is the more suspicious case.",
    },
  ],
});
