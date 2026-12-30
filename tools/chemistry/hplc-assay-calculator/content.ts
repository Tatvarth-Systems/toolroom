import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose raw material, tablets and capsules, or liquids.",
    "Type the peak areas of the standard, its weight, purity and dilutions.",
    "Do the same for the sample. Leave the second dilution blank if there was none.",
    "For a raw material, add the loss on drying or water to get the dried basis.",
    "Enter the limits of your specification to see at once whether the result is inside.",
  ],
  sections: [
    {
      heading: "How an assay by external standard works",
      paragraphs: [
        "You inject a solution of known strength and a solution of your sample. The area of a peak grows with the amount of substance. So the ratio of the two areas, times the strength of the standard, gives the strength of the sample solution.",
        "The rest is bookkeeping: what was weighed, which flask it went into and how much was diluted further. Most wrong assays come from there, so the working shows each step on its own. The arithmetic is the same for HPLC, GC and a UV reading against a standard.",
      ],
      formula: [
        "Assay % = (Sample area ÷ Standard area) × (Standard mg/mL ÷ Sample mg/mL) × Purity %",
        "mg per tablet = mg found in each mg of powder × Average weight",
        "% of label claim = mg per tablet ÷ Label claim × 100",
        "Dried basis = As is × 100 ÷ (100 − Loss on drying)",
      ],
    },
    {
      heading: "As is, dried and anhydrous basis",
      paragraphs: [
        "A powder that holds 2% water can't reach 100% as it stands. The dried basis takes the loss on drying out of the sum, and the anhydrous basis takes out the water by [Karl Fischer titration](/tools/karl-fischer-calculator). Use the one that your monograph names, and never both.",
        "Watch the standard as well. If its certificate gives the purity on the dried basis and you weighed it without drying, enter its water. If the certificate says as is, leave that field blank. Mixing this up shifts every result by the water content, and nobody sees it in the chromatogram.",
      ],
    },
    {
      heading: "Tablets, capsules and syrups",
      paragraphs: [
        "For tablets you weigh and powder a number of them, often 20, and take part of the powder. The average weight turns the result into mg per tablet. For capsules use the average weight of the content, without the shell.",
        "For a syrup or suspension enter the volume you took. If you weighed it because it is thick, divide the weight by its density first. When the active substance is a salt but the label speaks of the base, also multiply by the ratio of the two [molar masses](/tools/molar-mass-calculator). This page doesn't do that step for you.",
      ],
    },
    {
      heading: "Before you report the result",
      paragraphs: [
        "Check the system first, with the [system suitability calculator](/tools/system-suitability-calculator). Then round the result to the decimals of the specification, and only at the end. The [rounding and limit checker](/tools/result-rounding-and-limit-checker) follows the rules for that.",
        "The formulas are those in the calculation guide of the Indian Pharmacopoeia Commission (IPC/GD/10, 2022), and this tool is tested against its examples for a raw material, tablets and a suspension. Your registered method always comes first.",
      ],
    },
  ],
  useCases: [
    "QC analysts who check a spreadsheet or a result from the data system.",
    "Development labs that try a new dilution scheme.",
    "Raw material labs that report on the dried basis.",
    "Pharmacy students who learn the assay calculation step by step.",
  ],
  faq: [
    {
      question: "How do I calculate % assay from HPLC peak areas?",
      answer:
        "Divide the sample area by the mean standard area, multiply by the standard strength and its purity, and divide by the sample strength. Both strengths include all dilutions.",
    },
    {
      question: "What is the difference between potency and purity here?",
      answer:
        "Both are the percentage on the certificate of the standard that says how much of the powder is the substance. Enter that figure. If it is given in µg per mg, divide it by 10.",
    },
    {
      question: "Can an assay be above 100%?",
      answer:
        "Yes. Weighing, dilution and injection each vary a little, so a pure substance can give 100.4%. That is why many specifications allow up to 101 or 102%.",
    },
    {
      question: "Does it work with an internal standard?",
      answer:
        "Yes, if you enter ratios. Put the area of the substance divided by the area of the internal standard into the area fields, for the standard and for the sample.",
    },
  ],
});
