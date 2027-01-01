import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a buffer whose range includes the pH you need.",
    "Pick what you will make it from. Salts with crystal water are listed separately, because they weigh more.",
    "Enter the pH, the strength and the final volume.",
    "Set the temperature at which you check the pH. If you use the buffer somewhere colder or warmer, enter that too.",
    "Weigh both parts, check with a pH meter and adjust before you fill up.",
  ],
  sections: [
    {
      heading: "How a buffer recipe is worked out",
      paragraphs: [
        "A buffer holds a weak acid and its partner base side by side. Added acid is caught by the base, added alkali by the acid, so the pH moves only a little. The ratio of the two sets the pH, and the pKa tells which ratio you need. At a pH equal to the pKa they are equal.",
        "The simple form of this sum uses the pKa from a textbook. In a real buffer the ions influence each other and move the pKa. For phosphate at 0.1 M it drops from 7.20 to about 6.8. Without that correction, a recipe for pH 7.4 ends up about 0.4 too low. This page corrects for it with the Davies equation, and also for the temperature.",
      ],
      formula: [
        "pH = pKa + log₁₀ (Base ÷ Acid)",
        "Strength of the buffer = Acid + Base",
      ],
    },
    {
      heading: "Recipes for 1 litre of 0.1 M potassium phosphate",
      paragraphs: [
        "Both salts are weighed dry, at 25 °C. For 50 mM, enter the new strength and don't just halve the grams, because the pKa shifts a little.",
      ],
      table: {
        caption: "Grams for 1 L of 0.1 M phosphate buffer",
        head: ["pH", "KH₂PO₄", "K₂HPO₄"],
        rows: [
          ["6.8", "6.934", "8.542"],
          ["7.0", "5.331", "10.595"],
          ["7.2", "3.896", "12.431"],
          ["7.4", "2.729", "13.925"],
        ],
      },
    },
    {
      heading: "Tris and the cold room",
      paragraphs: [
        "Every pKa changes with temperature, but Tris is an extreme case. A Tris buffer set to pH 7.4 at 25 °C reads about 8.0 at 5 °C and 7.1 at 37 °C. Set the pH at the temperature of use, or enter that temperature here and aim for the shifted value. Phosphate hardly moves.",
      ],
    },
    {
      heading: "How close the recipe gets",
      paragraphs: [
        "The calculation was compared with published tables for citrate, acetate and phosphate buffers and stays within a tenth of a pH unit. The pKa values come from a review by the US standards institute NIST. Still, salts take up water, bottles age and meters drift, so treat the result as a very good start and finish with the pH meter.",
        "For HPLC, filter the buffer and check that it doesn't fall out when you mix it with the organic solvent. For methods from a pharmacopoeia, use the recipe printed there, even if this page gives other weights.",
      ],
    },
  ],
  useCases: [
    "HPLC analysts who need phosphate or acetate buffer for a mobile phase.",
    "Water labs that make the ammonia buffer at pH 10 for hardness.",
    "Biology labs that prepare Tris, HEPES or MOPS at a set temperature.",
    "Students who want to see the Henderson-Hasselbalch equation at work.",
  ],
  faq: [
    {
      question: "Which buffer should I choose?",
      answer:
        "One with a pKa within one unit of your pH, ideally closer. Then check that it suits the work: phosphate forms solids with calcium, Tris reacts with aldehydes, and citrate binds metals.",
    },
    {
      question: "Why does my recipe differ from another calculator?",
      answer:
        "A simple calculation uses the pKa for endlessly thin solutions. At 0.1 M that is wrong by up to 0.4 for phosphate. Compare the pKa shown in the results with the one the other tool uses.",
    },
    {
      question: "Can I make a stock and dilute it?",
      answer:
        "Yes, but the pH moves when you dilute. Phosphate goes up: a tenfold PBS stock at about 6.8 gives 7.4 at normal strength. This page is exact enough up to about 0.5 M only, so set the pH at the final strength.",
    },
    {
      question: "What does buffer capacity mean?",
      answer:
        "It is the amount of strong acid or alkali per litre that would move the pH by one unit, at the rate it starts with. A stronger buffer, and a pH near the pKa, give a higher figure.",
    },
  ],
});
