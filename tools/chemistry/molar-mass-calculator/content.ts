import { defineContent } from "@/catalog/types";
import { formatNumber } from "@/lib/money";

import { calculateMass } from "./logic";

/** Builds a table row for a common chemical: name, formula and molar mass. */
const row = (name: string, formula: string, label = name): string[] => {
  const { mass = 0, formula: read } = calculateMass(formula);
  return [label, read?.pretty ?? formula, formatNumber(mass, 2)];
};

export const content = defineContent({
  howTo: [
    "Type a formula, such as Al2(SO4)3, or the name of a common chemical, such as caustic soda.",
    "Check the line below the box. It shows the formula as the page understood it.",
    "Read the molar mass in g/mol, and the share of each element in the table.",
    "To convert, enter an amount in grams or moles.",
  ],
  sections: [
    {
      heading: "What molar mass tells you",
      paragraphs: [
        "Molar mass is the weight of one mole of a substance in grams. A mole is a fixed number of particles, about 6.022 × 10²³, in the same way that a dozen is 12. Scales measure grams, but reactions go by numbers of particles, so molar mass is the bridge between the two.",
        "To work it out, multiply the atomic weight of each element by the number of its atoms and add everything up. Water has two hydrogen atoms at 1.008 and one oxygen atom at 15.999, which gives 18.015 g/mol.",
        "Molecular weight, molecular mass and formula weight are used for the same number. Strictly, a salt such as NaCl has no molecules, so formula weight is the correct word there. The sum is the same.",
      ],
      formula: [
        "Molar mass = Σ (atomic weight × number of atoms)",
        "Moles = Grams ÷ Molar mass",
        "Percent of an element = Its mass in one mole ÷ Molar mass × 100",
      ],
    },
    {
      heading: "Hydrates: weigh what is in the bottle",
      paragraphs: [
        "Many salts hold water in their crystals. Copper sulfate from the bottle is usually CuSO₄·5H₂O at about 249.7 g/mol, while the dry salt has only 159.6 g/mol. If a method asks for the dry salt and you weigh the blue crystals, your solution comes out more than a third too weak.",
        "Read the formula on the label, including the part after the dot, and type all of it. You can write the dot as a full stop, an asterisk or a raised dot: `CuSO4.5H2O` works. In a double salt such as `K2SO4*2CaSO4*2H2O` use the asterisk, because a full stop before a number can also be a decimal point. Half a water, as in plaster of Paris, is `CaSO4.0.5H2O`.",
      ],
      table: {
        caption: "Dry salt and hydrate, in g/mol",
        head: ["Chemical", "Formula", "Molar mass"],
        rows: [
          row("Copper(II) sulfate", "CuSO4", "Copper sulfate, dry"),
          row("Copper(II) sulfate", "CuSO4·5H2O", "Copper sulfate, crystals"),
          row("Sodium carbonate", "Na2CO3", "Soda ash"),
          row("Sodium carbonate", "Na2CO3·10H2O", "Washing soda crystals"),
          row("Oxalic acid", "H2C2O4", "Oxalic acid, dry"),
          row("Oxalic acid", "H2C2O4·2H2O", "Oxalic acid, crystals"),
          row("Sodium thiosulfate", "Na2S2O3", "Sodium thiosulfate, dry"),
          row("Sodium thiosulfate", "Na2S2O3·5H2O", "Hypo crystals"),
        ],
      },
    },
    {
      heading: "Molar masses that labs look up most",
      paragraphs: [
        "These are worked out with the same atomic weights as the calculator, rounded to two decimals. Labels from different makers can differ in the last figure, because they use older tables or round earlier.",
      ],
      table: {
        caption: "Common lab chemicals, in g/mol",
        head: ["Chemical", "Formula", "Molar mass"],
        rows: [
          row("Hydrochloric acid", "HCl"),
          row("Sulfuric acid", "H2SO4"),
          row("Nitric acid", "HNO3"),
          row("Acetic acid", "CH3COOH"),
          row("Sodium hydroxide", "NaOH"),
          row("Potassium hydroxide", "KOH"),
          row("Sodium chloride", "NaCl"),
          row("Silver nitrate", "AgNO3"),
          row("Potassium permanganate", "KMnO4"),
          row("Potassium dichromate", "K2Cr2O7"),
          row("Potassium hydrogen phthalate", "KHC8H4O4"),
          row("Disodium EDTA dihydrate", "C10H14N2Na2O8·2H2O"),
          row("Calcium carbonate", "CaCO3"),
          row("Glucose", "C6H12O6"),
        ],
      },
    },
    {
      heading: "Common typing mistakes",
      paragraphs: [
        "Capital letters matter: `Co` is cobalt and `CO` is carbon monoxide. Brackets multiply everything inside them, so `Ca(OH)2` has two oxygen atoms and two hydrogen atoms. Without the brackets, `CaOH2` has only one oxygen.",
        "A number in front counts as well. `2H2O` gives the mass of two moles of water. For the reaction as a whole, use the [Stoichiometry Calculator](/tools/stoichiometry-calculator), which balances the equation first.",
      ],
    },
  ],
  useCases: [
    "Analysts who need the exact weight for a standard solution, starting from the hydrate on the shelf.",
    "Students who want to check homework on moles and percent composition, step by step.",
    "Plant chemists who compare the active content of two grades of a salt before buying.",
    "Teachers who prepare worksheets and need correct answers quickly.",
  ],
  faq: [
    {
      question: "Why does my textbook give a slightly different molar mass?",
      answer:
        "Atomic weights are revised as measurements improve, and books round them. Sulfuric acid is 98.07 with the IUPAC values used here and 98.08 in many books. For normal lab work the difference doesn't matter.",
    },
    {
      question: "How do I convert grams to moles?",
      answer:
        "Divide the grams by the molar mass. 25 g of sodium hydroxide at 39.997 g/mol is 0.625 mol. Type 25 in the amount box and the page shows it with the working.",
    },
    {
      question: "What is the difference between g/mol and dalton?",
      answer:
        "The number is the same for practical purposes. Dalton describes the mass of one molecule and is common for proteins. Grams per mole describes the mass of one mole.",
    },
    {
      question: "Can I calculate the molar mass of a polymer?",
      answer:
        "Only for one repeating unit, such as C2H4 for polyethylene. Real polymers are a mixture of chain lengths, so their average molar mass has to be measured.",
    },
  ],
});
