import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a SMILES, or several with one on each line.",
    "Add a name after a space if you want it as a heading.",
    "Compare formula and molar mass with what you expect.",
    "Save the picture as PNG or SVG, or take the MOL file.",
  ],
  sections: [
    {
      heading: "What a SMILES is",
      paragraphs: [
        "SMILES writes a molecule as a line of text. You walk along the bonds and note each atom, leaving out hydrogens. Ethanol becomes CCO: carbon, carbon, oxygen. Databases, papers and spreadsheets use it because it can be copied like any word. For people it is hard to read, and this page turns it back into a drawing. It uses OpenChemLib, an open-source library, and works on up to 24 lines at once.",
      ],
    },
    {
      heading: "The signs in short",
      paragraphs: [
        "A few rules are enough to read most of them, and to find the place where a copied one broke off.",
      ],
      table: {
        caption: "Signs in a SMILES",
        head: ["Sign", "Meaning", "Example"],
        rows: [
          ["C N O", "Atoms, with hydrogens added", "CCO is C2H6O"],
          ["= and #", "Double and triple bond", "C#N is CHN"],
          ["( )", "Branch", "CC(=O)O is C2H4O2"],
          ["Digits", "Ring opens and closes", "C1CCCCC1 is C6H12"],
          ["Small letters", "Aromatic atoms", "c1ccccc1 is C6H6"],
          ["[ ]", "Charge, isotope or rare element", "[NH4+] is H4N"],
          ["@ and @@", "Handedness", "C[C@H](N)C(=O)O is C3H7NO2"],
          [".", "Separate parts", "[Na+].[Cl-] is ClNa"],
        ],
      },
    },
    {
      heading: "One molecule, many SMILES",
      paragraphs: [
        "You can start at any atom, so CCO, OCC and C(O)C are all ethanol. Two lines that differ may well be the same substance. Compare the drawings and the formulas, not the text. Databases use a “canonical” form to avoid this, but each program has its own.",
        "Formulas are in Hill order: carbon first, then hydrogen, then the other elements by the alphabet. For salts without carbon that looks odd, and common salt reads ClNa.",
      ],
    },
    {
      heading: "When a line can't be read",
      paragraphs: [
        "The usual causes are a missing bracket, a ring number that appears once only, or text cut off by a spreadsheet cell. The page tells you what is wrong and roughly where. It also looks for unclosed brackets that some programs pass over in silence and then draw as another molecule. If an atom has too many bonds, you get a warning beside the drawing.",
        "To change a structure, copy its SMILES into the [structure drawer](/tools/chemical-structure-drawer). For percentages of each element, use the [molar mass calculator](/tools/molar-mass-calculator).",
      ],
    },
  ],
  useCases: [
    "See two dozen structures at once and spot the one that is wrong.",
    "Turn the SMILES from a database into sharp drawings in black or color.",
    "Change one sign and watch what happens to the molecule.",
  ],
  faq: [
    {
      question: "Where do I find the SMILES of a substance?",
      answer:
        "Search its name on PubChem or in Wikipedia's box of chemical data. Suppliers often list it on the product page. Copy the whole line, as long ones are easily cut off.",
    },
    {
      question: "Does the drawing show left and right forms?",
      answer:
        "Yes, if the SMILES has @ signs for atoms or slashes for double bonds. They become wedges, dashes and the right side of the double bond. Without them the drawing leaves it open.",
    },
    {
      question: "Why does the drawing look different from my book?",
      answer:
        "SMILES holds no positions, so the program chooses its own. It may be turned or mirrored on the page and still be the same molecule. Move it as you like in the structure drawer.",
    },
    {
      question: "Can I use placeholders such as R or *?",
      answer:
        "A * is accepted and drawn as an open position. There is no formula or mass then, because the rest is unknown. The letter R isn't part of SMILES.",
    },
    {
      question: "Do my SMILES leave my device?",
      answer:
        "No. The drawing library is loaded once with the page and then works in your browser, even without a connection.",
    },
  ],
});
