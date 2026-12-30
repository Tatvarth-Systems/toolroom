import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the starting materials, then = or ->, then the products. Put + between substances.",
    "For ions, add the charge after a ^ sign, such as MnO4^- or Fe^2+. Write an electron as e-.",
    "Read the balanced equation. Numbers you typed in front of formulas are corrected where needed.",
    "Check the table: every element has the same count on the left and on the right.",
    "Copy the equation in plain text for your notes or report.",
  ],
  sections: [
    {
      heading: "Why an equation has to balance",
      paragraphs: [
        "Atoms are not made or lost in a chemical reaction. They only change partners. If four iron atoms go in, four have to come out. Balancing means finding how many of each substance make that true.",
        "You may only change the numbers in front of the formulas. Changing a small number inside a formula makes a different substance: H₂O₂ is not more water, it is hydrogen peroxide.",
      ],
      formula: ["Fe + O₂ → Fe₂O₃", "4 Fe + 3 O₂ → 2 Fe₂O₃"],
    },
    {
      heading: "How to balance by hand",
      paragraphs: [
        "Start with the substance that has the most different elements, and give it the number 1. Balance the elements that appear in only one substance on each side. Leave oxygen and hydrogen for the end, and elements on their own, such as O₂, for the very last.",
        "If a half appears, double everything. Burning butane first gives 6½ O₂, so the final equation starts with two butanes and 13 O₂. Then count each element once more on both sides.",
        "This page does it in another way. It writes one line of algebra per element and solves them all together with exact fractions, so nothing is rounded.",
      ],
    },
    {
      heading: "Redox and ionic equations",
      paragraphs: [
        "In solution, the charge must balance too. In the reaction of permanganate with iron(II), both sides have to end up with the same total charge. Type the charges, and the page counts them like one more element.",
        "Remember what the solution offers. Acid gives H⁺ and water, a base gives OH⁻ and water. If the equation can't be balanced, one of these is usually missing. For a half reaction, add electrons as e- on the side where they belong.",
      ],
      table: {
        caption: "Redox reactions used in titrations",
        head: ["Titration", "Balanced equation"],
        rows: [
          [
            "Permanganate and iron(II)",
            "MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O",
          ],
          [
            "Permanganate and oxalate",
            "2 MnO₄⁻ + 5 C₂O₄²⁻ + 16 H⁺ → 2 Mn²⁺ + 10 CO₂ + 8 H₂O",
          ],
          [
            "Dichromate and iron(II)",
            "Cr₂O₇²⁻ + 6 Fe²⁺ + 14 H⁺ → 2 Cr³⁺ + 6 Fe³⁺ + 7 H₂O",
          ],
          ["Iodine and thiosulfate", "I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻"],
        ],
      },
    },
    {
      heading: "When more than one answer fits",
      paragraphs: [
        "Some equations can be balanced in many ways. Permanganate with hydrogen peroxide in acid is the best known case. The peroxide can fall apart by itself while the other reaction runs, and counting atoms can't tell how much of each takes place.",
        "The page then lists several answers with small numbers and says so. The right one comes from the electrons: each permanganate takes five, each peroxide gives two, so the ratio is 2 to 5. If you type numbers that balance, the page keeps them. For masses and yields of a balanced reaction, go on to the [Stoichiometry Calculator](/tools/stoichiometry-calculator).",
      ],
    },
  ],
  useCases: [
    "Students who want to check an answer and find the element they missed.",
    "Teachers who need balanced equations for a worksheet, ready to copy.",
    "Analysts who write a method and want the exact ratio between titrant and sample.",
  ],
  faq: [
    {
      question: "Why does it say that no numbers balance my equation?",
      answer:
        "Usually a product is missing or a formula has a typing mistake. In solutions, look for water, H+ or OH-. In combustion, check that you wrote O2 and not O.",
    },
    {
      question: "Does a balanced equation mean that the reaction happens?",
      answer:
        "No. Balancing only counts atoms and charge. Many balanced equations describe reactions that never take place, or that need heat or a catalyst.",
    },
    {
      question: "Can I add (s), (l), (g) and (aq)?",
      answer:
        "Yes. You can type or paste them, and the balancer leaves them out. They don't change the numbers.",
    },
    {
      question: "How do I type the arrow?",
      answer:
        "An equals sign is enough. You can also type ->, or paste an arrow or the double arrow for equilibrium.",
    },
  ],
});
