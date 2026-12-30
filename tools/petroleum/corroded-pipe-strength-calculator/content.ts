import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the pipe size, the wall and the steel grade.",
    "Choose the type of line for the design factor.",
    "Enter the deepest metal loss and its length along the pipe.",
    "Add the pressure in the line to compare it.",
    "Take the result to the integrity engineer, who decides.",
  ],
  sections: [
    {
      heading: "At the open pit",
      paragraphs: [
        "The inspection pig reported metal loss, the pipe is dug up, and the coating is off. The pit gauge says 2.8 mm deep over 160 mm, on an 18 inch pipe with a wall of 7.1 mm. Can the line stay at 70 bar until the repair? A first answer is needed now, before the office opens the big software.",
        "For this case, in X52 steel in class 1, the original method gives 72.3 bar and the modified one 74.2 bar. The sound pipe is designed for 80.5 bar. So 70 bar is just below both, which is a reason to report quickly and not a reason to relax.",
      ],
    },
    {
      heading: "Two methods, one idea",
      paragraphs: [
        "Both come from burst tests on corroded pipe. Depth matters most, and length along the pipe comes next. Width around the pipe hardly counts for inner pressure. The original method, ASME B31G, treats the pit as a parabola, and above a certain length as a flat groove. The modified one takes 85% of depth times length and a better factor for bulging.",
        "Neither is always the stricter one, so the page shows both and puts the lower one on top. Your procedure says which of them counts.",
      ],
      formula: [
        "A = 0.893 × L ÷ √(D × t)",
        "Original, A up to 4: P′ = 1.1 × P × (1 − ⅔ d/t) ÷ (1 − ⅔ d/t ÷ √(A² + 1))",
        "Original, A above 4: P′ = 1.1 × P × (1 − d/t)",
        "P′ is never more than the design pressure P",
      ],
      table: {
        caption:
          "Pressure in bar for 457 × 7.1 mm, X52, class 1: original / modified",
        head: [
          "Depth",
          "50 mm long",
          "100 mm long",
          "200 mm long",
          "400 mm long",
        ],
        rows: [
          ["20%", "80.5 / 80.5", "80.5 / 80.5", "80.0 / 80.5", "70.9 / 80.5"],
          ["30%", "80.5 / 80.5", "79.4 / 80.5", "75.5 / 78.5", "62.0 / 75.4"],
          ["40%", "80.5 / 80.5", "75.8 / 79.1", "70.7 / 71.9", "53.2 / 68.1"],
          ["50%", "80.1 / 80.5", "72.0 / 73.5", "65.7 / 64.8", "44.3 / 60.5"],
          ["60%", "77.6 / 80.5", "67.7 / 67.1", "60.5 / 57.2", "35.4 / 52.5"],
          ["70%", "74.7 / 76.0", "63.1 / 59.7", "55.1 / 49.0", "26.6 / 44.3"],
        ],
      },
    },
    {
      heading: "Where the method ends",
      paragraphs: [
        "It is made for smooth corrosion in the body of the pipe. It doesn't cover cracks, dents, gouges, mill faults, or corrosion on a weld, and it knows nothing of bending or soil movement. Up to 10% depth, it asks for no lower pressure. From 80% on, it asks for repair or replacement.",
        "Pits that lie close together act as one long pit. How close is too close depends on your procedure, so measure the whole group as one if in doubt.",
      ],
    },
    {
      heading: "Measuring well",
      paragraphs: [
        "Clean to bare steel before you measure. Take the depth from the original surface with a bridge that rests on sound pipe, and check the wall beside the pit by ultrasound, because the real wall may differ from the nominal one. Lower the pressure first if your rules ask for it: digging up and cleaning a corroded line at full pressure can kill.",
        "The formulas here follow the 1991 edition, which can be read freely and has worked examples; our results match six of them. Newer editions add further levels. For the design pressure of sound pipe, see the [pipe pressure calculator](/tools/pipe-pressure-calculator).",
      ],
    },
  ],
  useCases: [
    "Integrity engineers at a dig after an inspection run.",
    "Maintenance officers who must report a find the same day.",
    "Inspectors who check a contractor's sheet.",
    "Students who learn how corrosion lowers strength.",
  ],
  faq: [
    {
      question: "Is this the same as RSTRENG?",
      answer:
        "No. RSTRENG's full method uses many depth readings along the pit. This page has the two simple methods, which need only the largest depth and the length.",
    },
    {
      question: "Which wall do I enter?",
      answer:
        "The nominal wall by which the pipe was designed, unless your procedure asks for the measured one. If ultrasound beside the pit shows less, calculate with the smaller figure too.",
    },
    {
      question: "Does corrosion inside the pipe count too?",
      answer:
        "The formulas work for both sides. Inside, you need depth and length from the inspection run or from ultrasound, and these carry an error that you should add.",
    },
    {
      question: "Why is the tool in Beta?",
      answer:
        "The sums match the examples of the standard, but no integrity engineer has reviewed the page yet. Compare it with your own software before you lean on it.",
    },
    {
      question: "How much error should I add for pig data?",
      answer:
        "Take it from the contract of the inspection run. A depth tolerance of 10% of the wall at 80% certainty is common. Add it to the reported depth and calculate again.",
    },
  ],
});
