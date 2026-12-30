import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the resin and its EEW from the data sheet.",
    "Add other resins, reactive diluents and fillers with their parts. Leave the EEW of a filler empty.",
    "Enter the AHEW of the hardener, or the molar mass and hydrogens of a pure amine.",
    "Type the size of your batch to get both weights.",
    "Add both densities if you measure by volume.",
  ],
  sections: [
    {
      heading: "How the mixing ratio is worked out",
      paragraphs: [
        "EEW is the epoxy equivalent weight: the grams of resin that hold one mole of epoxy groups. AHEW is the grams of hardener that hold one mole of reactive N–H hydrogens. One hydrogen opens one epoxy group, so the two weights belong together. A typical liquid resin has an EEW of about 190.",
        "Unlike polyester, epoxy doesn't set faster with more hardener. Too much or too little leaves loose ends, and the result stays soft, sticky or weak. Weigh both parts to within a few percent.",
      ],
      formula: [
        "Parts for 100 of resin = AHEW × 100 ÷ EEW",
        "EEW of a mix = Total weight ÷ (Weight A ÷ EEW A + Weight B ÷ EEW B + …)",
        "AHEW of an amine = Molar mass ÷ Number of N–H hydrogens",
      ],
    },
    {
      heading: "Common amines with a resin of EEW 190",
      paragraphs: [
        "These hold for the pure substance. A product sold as a hardener is usually a blend or an adduct with its own AHEW, so take that from the data sheet.",
      ],
      table: {
        caption: "Hardener for 100 parts of resin",
        head: ["Amine", "N–H hydrogens", "AHEW", "Parts"],
        rows: [
          ["DETA", "5", "20.6", "10.9"],
          ["TETA", "6", "24.4", "12.8"],
          ["IPDA", "4", "42.6", "22.4"],
          ["MXDA", "4", "34.0", "17.9"],
        ],
      },
    },
    {
      heading: "Fillers, pigments and diluents",
      paragraphs: [
        "Sand, talc and pigment add weight but no epoxy groups. They raise the EEW of the mix, so 100 parts of a filled resin need much less hardener. The Olin resin guide shows it: 230 parts of two resins and a diluent with 230 parts of filler have an EEW of 391. They take 5.27 parts of DETA instead of 10.9.",
        "A reactive diluent has epoxy groups and gets its own EEW. Solvents and non-reactive diluents count like a filler. Forgetting this is the usual reason why a filled floor coating stays soft.",
      ],
    },
    {
      heading: "Weight, volume and heat",
      paragraphs: [
        "A ratio by weight is not the ratio by volume, since hardeners are usually lighter than resins. Enter both densities to convert it. If the can says 2:1 by volume, use exactly that; the maker has done this sum already.",
        "Curing gives off heat, and a full bucket can't get rid of it. Large batches can smoke, crack or burn within minutes. Mix what you can use in the pot life, and pour it out into a wide tray. To count the hydrogens of an amine, look at its structure: each NH₂ gives two and each NH one. The [molar mass calculator](/tools/molar-mass-calculator) gives the weight.",
      ],
    },
  ],
  useCases: [
    "Coating and flooring makers who add filler or pigment to a system.",
    "Composite shops that switch to a resin with another EEW.",
    "Formulators who compare hardeners before a trial.",
    "Hobby builders who only know a ratio by weight but measure by volume.",
  ],
  faq: [
    {
      question: "How do I turn an epoxy value into EEW?",
      answer:
        "Divide 100 by the epoxy value in equivalents for 100 g. A value of 0.53 gives an EEW of about 189. If it is in equivalents for a kilogram, divide 1,000 by it.",
    },
    {
      question: "What does phr mean?",
      answer:
        "Parts per hundred of resin, by weight. 25 phr means 25 g of hardener for every 100 g of resin. For a filled mix, check whether the maker counts the resin alone or the whole mix.",
    },
    {
      question: "Can I add extra hardener to speed it up?",
      answer:
        "No. The extra amine finds nothing to react with and stays in the film. For more speed, use a faster hardener, an accelerator from the maker or a warmer room.",
    },
    {
      question: "Does this work for anhydride hardeners?",
      answer:
        "Not directly. Anhydrides follow another ratio, often 0.8 to 1.0 mole for each epoxy group, and need an accelerator. Use the amount from the data sheet of the hardener.",
    },
  ],
});
