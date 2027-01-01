import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type a name, a symbol or an atomic number, or tap an element in the table.",
    "Read its atomic weight, electrons, oxidation states and physical data in the card above the table.",
    "Choose what each cell shows, such as electronegativity or melting point, to compare across the table.",
    "On a phone, swipe the table sideways.",
  ],
  sections: [
    {
      heading: "How to read the table",
      paragraphs: [
        "Elements stand in order of their atomic number, the number of protons. Each row is a period and each column is a group. Elements in a group have a similar arrangement of outer electrons, so they react alike: lithium, sodium and potassium all fizz in water, and helium, neon and argon hardly react at all.",
        "Metals fill the left and the middle, nonmetals sit at the upper right, and the metalloids lie on the steps between them. The two rows at the bottom belong into periods 6 and 7. They are moved down only to keep the table narrow.",
      ],
    },
    {
      heading: "Trends worth knowing",
      paragraphs: [
        "Electronegativity, the pull on shared electrons, grows from left to right and falls from top to bottom. Fluorine is the strongest at 3.98. Choose electronegativity in the list above the table and the pattern is easy to see.",
        "A large gap between two elements points to an ionic bond, as in sodium chloride. A small gap points to a covalent bond, as in methane. It is a rule of thumb with exceptions, not a law.",
        "Tungsten melts at a higher temperature than any other metal, at about 3,400 °C. Mercury is the only metal that is liquid at 25 °C, though gallium melts in a warm hand.",
      ],
    },
    {
      heading: "Why some atomic weights are ranges",
      paragraphs: [
        "Most elements are mixtures of isotopes, and for some the mixture depends on where the sample comes from. IUPAC therefore gives a range for 14 elements, among them hydrogen, carbon, chlorine, sulfur and lead. The card shows the range together with the short value that calculations use.",
        "Elements such as technetium and radon have no stable isotope and no standard weight. For them, the figure in square brackets is the mass number of one isotope.",
      ],
      table: {
        caption: "Standard atomic weights that IUPAC changed in 2024",
        head: ["Element", "Before", "Now"],
        rows: [
          ["Zirconium", "91.224", "91.222"],
          ["Gadolinium", "157.25", "157.249"],
          ["Lutetium", "174.9668", "174.96669"],
        ],
      },
    },
    {
      heading: "Where the figures come from",
      paragraphs: [
        "Atomic weights are those of IUPAC's Commission on Isotopic Abundances and Atomic Weights. The other properties come from PubChem, a public database of the US National Library of Medicine. Where PubChem has no value, the card says so.",
        "Physical data depend on the form of the element. Carbon, phosphorus and tin have several forms with different densities, so use a handbook when a design depends on the number. To get the mass of a whole compound, use the [Molar Mass Calculator](/tools/molar-mass-calculator).",
      ],
    },
  ],
  useCases: [
    "Students who revise groups, periods and trends before an exam.",
    "Lab staff who need a current atomic weight without searching for the wall chart.",
    "Teachers who show a property across the whole table on the class screen.",
  ],
  faq: [
    {
      question: "How many elements are there?",
      answer:
        "118 are confirmed and named. The last four, nihonium, moscovium, tennessine and oganesson, got their names in 2016.",
    },
    {
      question: "Is it aluminium or aluminum, sulphur or sulfur?",
      answer:
        "IUPAC writes aluminium, caesium and sulfur, and so does this table. The search also understands aluminum, cesium and sulphur.",
    },
    {
      question: "Why are lanthanum and actinium in the bottom rows?",
      answer:
        "Chemists don't agree on which elements belong under yttrium. Many tables, like this one, put all 15 from lanthanum to lutetium in the bottom row and leave the place open.",
    },
    {
      question: "Can I use the table without internet?",
      answer:
        "Yes. Once the page has loaded, the search and all element cards work without a connection until you close the tab.",
    },
  ],
});
