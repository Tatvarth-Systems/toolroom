import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Start on the canvas, or open an example or a SMILES.",
    "Pick a ring, bond or element in the toolbar.",
    "Tap an atom to add to it, or drag to set the direction of a bond.",
    "Watch formula, molar mass and SMILES change below.",
    "Save the drawing as PNG, SVG or MOL file.",
  ],
  sections: [
    {
      heading: "Reading a skeletal formula",
      paragraphs: [
        "Chemists leave out most of the letters. Every corner and every end of a line is a carbon atom, and it carries as many hydrogens as it needs for four bonds. Only other elements are written out, together with the hydrogens on them. That keeps even a large molecule easy to read. The editor adds the hydrogens to the formula for you, so a plain hexagon counts as C₆H₁₂.",
        "A wedge points towards you, a dashed bond away from you. They matter for molecules that exist in left and right forms, such as amino acids.",
      ],
    },
    {
      heading: "Which file for which job",
      paragraphs: [
        "The drawing can leave the page in four ways. A picture can't be changed back into a molecule, so keep the MOL file or the SMILES as well if you want to go on working later.",
      ],
      table: {
        caption: "Export formats",
        head: ["Format", "Good for"],
        rows: [
          ["PNG", "Word, slides, exam papers, messages"],
          ["SVG", "Posters and print, sharp at any size"],
          ["MOL file", "Other chemistry programs and databases"],
          ["SMILES", "Searches, spreadsheets, a line in an email"],
        ],
      },
    },
    {
      heading: "Drawing tips",
      paragraphs: [
        "Begin with the largest ring and add the side chains afterwards. For a double bond, draw over a single one again. With the mouse over an atom, typing a letter such as N or O changes the element. The toolbar also has an undo step and a button that tidies up the angles. Charges have buttons of their own, so an ammonium ion gets its plus sign and the right number of hydrogens.",
        "If an atom ends up with too many bonds, the page warns you. It checks counts only. A structure without a warning can still be one that nobody can make.",
      ],
    },
    {
      heading: "From drawing to lab work",
      paragraphs: [
        "The molar mass uses IUPAC's standard weights, the same as our [molar mass calculator](/tools/molar-mass-calculator), where you can see the share of each element. If you have a list of SMILES instead of a drawing, the [SMILES viewer](/tools/smiles-viewer) draws them all at once. The canvas and the pictures come from OpenChemLib, an open-source library under the BSD license.",
      ],
    },
  ],
  useCases: [
    "Draw a clean structure with a clear licence instead of copying one from the web.",
    "Put reactant and product into the report as sharp pictures.",
    "Draw what you look for and paste its SMILES into PubChem.",
  ],
  faq: [
    {
      question: "May I use the pictures in a book or a paper?",
      answer:
        "Yes. The drawings are yours, and we ask for no credit. Journals often have their own style for bond length and font, so read their guide for authors first.",
    },
    {
      question: "Can I draw reactions with arrows?",
      answer:
        "Not here. Draw each substance on its own, save it, and put the arrow between them in your document. To balance the equation, use the chemical equation balancer.",
    },
    {
      question: "Does it give the name of my molecule?",
      answer:
        "No. Naming by IUPAC rules is hard, and a wrong name is worse than none. Copy the SMILES into PubChem's search, which shows the names of known substances.",
    },
    {
      question: "Does it work on a phone?",
      answer:
        "Yes, with a finger, though a tablet or a mouse is easier for larger molecules. The toolbar needs some width, so turn a small phone sideways.",
    },
    {
      question: "Are my structures uploaded?",
      answer:
        "No. The editor runs in your browser and saves nothing. Unpublished structures stay with you, but they are gone after a reload, so save the MOL file.",
    },
  ],
});
