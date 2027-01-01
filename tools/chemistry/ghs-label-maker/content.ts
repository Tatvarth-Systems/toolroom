import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Open section 2 of the supplier's safety data sheet.",
    "Type the product name and paste the H-codes.",
    "Paste the P-codes, or start from the common ones and edit them.",
    "Add the supplier, contents and batch number.",
    "Choose a label size, then print in color at a scale of 100%.",
  ],
  sections: [
    {
      heading: "What belongs on a GHS label",
      paragraphs: [
        "GHS is the UN's system for hazard labels. It lets a worker in Pune, Dubai or Hamburg read the same drum in the same way. A full label has six parts: the product name, the red-framed signs, one signal word, the hazard statements, the precautionary statements, and the supplier with address and phone. The page puts them in place once it has the codes.",
        "The codes come from section 2 of the safety data sheet. The page doesn't classify a product, and you shouldn't guess either. For a mixture that you make yourself, a trained person has to work out the classification first.",
      ],
    },
    {
      heading: "The nine signs",
      paragraphs: [
        "Each hazard statement brings its own sign, and each sign appears once at most. This table shows typical statements behind them.",
      ],
      table: {
        caption: "GHS pictograms and examples of their statements",
        head: ["Sign", "Code", "Example"],
        rows: [
          ["Exploding bomb", "GHS01", "H240 Heating may cause an explosion"],
          ["Flame", "GHS02", "H225 Highly flammable liquid and vapour"],
          ["Flame over circle", "GHS03", "H272 May intensify fire; oxidizer"],
          [
            "Gas cylinder",
            "GHS04",
            "H280 Contains gas under pressure; may explode if heated",
          ],
          [
            "Corrosion",
            "GHS05",
            "H314 Causes severe skin burns and eye damage",
          ],
          ["Skull and crossbones", "GHS06", "H301 Toxic if swallowed"],
          ["Exclamation mark", "GHS07", "H302 Harmful if swallowed"],
          ["Health hazard", "GHS08", "H350 May cause cancer"],
          ["Environment", "GHS09", "H400 Very toxic to aquatic life"],
        ],
      },
    },
    {
      heading: "Why a sign can be missing",
      paragraphs: [
        "Strong signs push weaker ones out, so the label stays clear. If one statement asks for “Danger”, the word “Warning” isn't used. The skull replaces the exclamation mark under the UN and EU rules. In the US it does so only for acute toxicity, and the page tells you when a US label needs both. The corrosion sign replaces it for skin and eye irritation. The health hazard sign does so for skin allergy and irritation, if it is there because of allergy by breathing. The page applies these rules for you.",
        "Codes such as H228, H242 or H272 cover more than one category with different signal words. The page then asks which one your data sheet names.",
      ],
    },
    {
      heading: "How large the label should be",
      paragraphs: [
        "Signs have to be easy to see. European practice is a fifteenth of the label for each sign and never less than one square centimetre, and the page starts from there. For containers up to 3 litres, 74 × 52 mm is the usual size, then 105 × 74 mm up to 50 litres, 148 × 105 mm up to 500 litres, and 210 × 148 mm above that. Check the current text of your own rules, because they change.",
        "In small bottles the full text rarely fits. Many rules allow a short version with the rest on the outer box. In the US, bottles up to 100 mL can carry the name, signs, signal word, and the maker's name and phone, with a note that the full label is on the outer package.",
      ],
    },
    {
      heading: "Is it required in India?",
      paragraphs: [
        "When we last checked, on 30 December 2026, India's Chemicals (Management and Safety) Rules, which would bring in GHS labels, were still a draft. Other rules on hazardous chemicals, transport and pesticides do apply and have their own labels. Exporters need GHS labels for most markets, often in the local language. This page writes the statements in English only.",
      ],
    },
  ],
  useCases: [
    "Label the cans that you fill from a large drum with the same warnings.",
    "Send a 500 mL sample abroad with the signs that the customer expects.",
    "Show new staff how codes on a data sheet become signs on a label.",
  ],
  faq: [
    {
      question: "Can I copy the whole text of section 2?",
      answer:
        "Yes. The page picks out the H-codes and ignores the words around them. It does the same for P-codes, as long as each stands alone or in a list. Words after a code on its line replace the standard sentence.",
    },
    {
      question: "How many precautionary statements should I print?",
      answer:
        "European rules ask for no more than six unless the hazards need more. Use the ones on the data sheet. If you leave the box blank, the page offers up to six common ones, which you should compare with the sheet.",
    },
    {
      question: "What do the dots in a statement mean?",
      answer:
        "The supplier has to fill them in. For P501, write the code and your own words on one line, such as “P501 Dispose of contents through a licensed waste firm”.",
    },
    {
      question: "Can I print in black and white?",
      answer:
        "No. The frame of the signs has to be red. If you only have a black printer, buy labels with the red frames printed on them.",
    },
    {
      question: "Is this also the label for transport?",
      answer:
        "No. Trucks, ships and planes use the diamond labels for dangerous goods, with a class number and a UN number. A drum often needs both kinds.",
    },
  ],
});
