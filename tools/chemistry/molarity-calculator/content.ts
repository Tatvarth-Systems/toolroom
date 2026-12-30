import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose what you are looking for: the grams to weigh, the molarity or the volume.",
    "Type the substance as a formula or a common name. If you only know its molar mass, type that number.",
    "Enter the two amounts you know and pick their units.",
    "Add the purity from the label if it is below 100%.",
    "Read the answer and follow the steps to make the solution.",
  ],
  sections: [
    {
      heading: "What molarity means",
      paragraphs: [
        "Molarity tells how many moles of a substance are in one litre of solution. A 1 M solution holds one mole per litre. The litre is the finished solution, not the water you add, which is why you dissolve first and fill up to the mark afterwards.",
        "Three amounts belong together: mass, volume and molarity. When you know two of them and the molar mass, the third follows.",
      ],
      formula: [
        "Mass (g) = Molarity (mol/L) × Volume (L) × Molar mass (g/mol)",
        "With purity: Mass to weigh = Mass ÷ Purity",
      ],
    },
    {
      heading: "Grams for one litre of 0.1 M",
      paragraphs: [
        "These are common solutions in a lab. For another strength or volume, multiply: 500 mL of 0.1 M sodium chloride takes half of 5.844 g, so 2.922 g.",
      ],
      table: {
        caption: "Pure substance for 1 L of 0.1 M solution",
        head: ["Substance", "Formula", "Molar mass", "Grams"],
        rows: [
          ["Sodium chloride", "NaCl", "58.44", "5.844"],
          ["Potassium chloride", "KCl", "74.55", "7.455"],
          ["Sodium hydroxide", "NaOH", "40.00", "4.000"],
          ["Sodium carbonate, dry", "Na2CO3", "105.99", "10.599"],
          ["Silver nitrate", "AgNO3", "169.87", "16.987"],
          ["Potassium hydrogen phthalate", "KHC8H4O4", "204.22", "20.422"],
          ["Copper sulfate, blue", "CuSO4·5H2O", "249.68", "24.968"],
          [
            "EDTA disodium, dihydrate",
            "C10H14N2Na2O8·2H2O",
            "372.24",
            "37.224",
          ],
        ],
      },
    },
    {
      heading: "Two mistakes that spoil a solution",
      paragraphs: [
        "The first is the wrong hydrate. Blue copper sulfate carries five molecules of water and weighs 249.68 g per mole, the dry white salt only 159.60 g. If you use the wrong one, the solution is off by more than a third. Compare the formula on the bottle with the one shown under the box.",
        "The second is purity. Caustic soda pellets with an assay of 98% need 10.2 g instead of 10 g for 250 mL of 1 M solution. They also take up moisture while you weigh. For a titration, such a solution has to be standardised in any case, so the weighing only has to come close.",
      ],
    },
    {
      heading: "Liquids from a bottle",
      paragraphs: [
        "Concentrated acids are sold by weight percent and density, so grams alone don't help much. The [acid dilution calculator](/tools/acid-dilution-calculator) gives the millilitres to take. If you already have a molar stock, the [dilution calculator](/tools/dilution-calculator) is the shorter way. Whichever you use, write the name, the strength, the date and your initials on the bottle before you put it on the shelf.",
      ],
    },
  ],
  useCases: [
    "Analysts who prepare reagents and want a second pair of eyes on the weight.",
    "Students who prepare for a practical and need the grams for each solution.",
    "Teachers who make stock solutions for a whole class.",
    "Research labs that work out how much solution the rest of a bottle will give.",
  ],
  faq: [
    {
      question: "How many grams of NaOH make 1 litre of 1 M solution?",
      answer:
        "40 g of pure sodium hydroxide, or 40.8 g if the pellets have an assay of 98%. The solution gets hot, so add the pellets to the water in small portions.",
    },
    {
      question: "What is the difference between molarity and molality?",
      answer:
        "Molarity counts moles per litre of solution, molality moles per kilogram of solvent. In dilute water solutions the two are nearly the same. Molality doesn't change with temperature.",
    },
    {
      question: "Do I add the water of a hydrate to the volume?",
      answer:
        "No. You fill up to the mark, so the water in the crystals becomes part of the total by itself. It only matters for the weight, and the molar mass of the hydrate takes care of that.",
    },
    {
      question: "How exact is the result?",
      answer:
        "The sum uses IUPAC's atomic weights and is more exact than any balance. Your weighing, the flask and the purity on the label decide how close the solution really is.",
    },
  ],
});
