import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose what you want to find: concentration, absorptivity or absorbance.",
    "Enter the reading as absorbance or as percent transmittance.",
    "Enter the absorptivity from your method or a reference, and choose how it is stated.",
    "Check the path length. Most cells are 1 cm wide.",
    "Add a blank, a dilution or the substance if you need them.",
  ],
  sections: [
    {
      heading: "The law in plain words",
      paragraphs: [
        "A coloured solution swallows light. Twice the concentration swallows twice as much, and so does twice the path through the cell, as long as you count in absorbance. This makes absorbance so handy: it grows in a straight line, while transmittance doesn't.",
        "The third factor is how strongly the substance absorbs at your wavelength. Chemists state it per mole as ε, in L/(mol·cm). Pharmacopoeias state the absorbance of a 1% solution in a 1 cm cell, written A(1%, 1 cm). With the molar mass one can be turned into the other.",
      ],
      formula: [
        "A = ε × c × l",
        "A = −log₁₀(Transmittance ÷ 100)",
        "ε = A(1%, 1 cm) × Molar mass ÷ 10",
      ],
    },
    {
      heading: "Transmittance and absorbance side by side",
      paragraphs: [
        "At an absorbance of 1, only a tenth of the light reaches the detector. At 2 it is a hundredth, and at 3 a thousandth. This is why very dark solutions read poorly: a trace of stray light already spoils the result.",
      ],
      table: {
        caption: "Light that passes through",
        head: ["Absorbance", "Transmittance"],
        rows: [
          ["0.1", "79.43%"],
          ["0.3", "50.12%"],
          ["0.5", "31.62%"],
          ["1", "10.00%"],
          ["1.5", "3.16%"],
          ["2", "1.00%"],
          ["3", "0.10%"],
        ],
      },
    },
    {
      heading: "Worked example: NADH at 340 nm",
      paragraphs: [
        "NADH is measured in many enzyme tests, with ε = 6,220 L/(mol·cm) at 340 nm. A reading of 0.311 in a 1 cm cell gives 0.311 ÷ 6,220 = 0.00005 mol/L, or 50 µM. If the sample was diluted ten times before, the original held 500 µM.",
      ],
    },
    {
      heading: "When the straight line bends",
      paragraphs: [
        "The law holds for clear, fairly dilute solutions and light of one wavelength. Turbid samples scatter light and read too high. In strong solutions the molecules influence each other. Substances such as indicators change colour with the pH, so the buffer has to match the reference.",
        "An absorptivity from a book is only as good as the match between your conditions and theirs. For results that count, measure standards on your own instrument and use the [calibration curve calculator](/tools/calibration-curve-calculator).",
      ],
    },
  ],
  useCases: [
    "Pharma labs that work with A(1%, 1 cm) from a monograph.",
    "Biochemistry labs that follow NADH or a dye.",
    "Teachers and students who practise with A = εcl.",
    "Anyone with an older photometer that only shows percent transmittance.",
  ],
  faq: [
    {
      question: "How do I convert transmittance to absorbance?",
      answer:
        "Take the logarithm of 100 divided by the percent transmittance. For 40% that is log(2.5) = 0.398. Choose % T next to the reading and the page does it for you.",
    },
    {
      question: "Which absorbance range is best?",
      answer:
        "Roughly 0.1 to 1 works well on most instruments. Above 2, dilute the sample. Good instruments go higher, so look at the manual or at your own check.",
    },
    {
      question: "Is absorbance the same as optical density?",
      answer:
        "For clear solutions, yes. For cell suspensions, OD600 mostly measures scattered light, so this law with a fixed ε doesn't apply.",
    },
    {
      question: "Does absorbance have a unit?",
      answer:
        "No, it is a plain number. You may still see AU or a.u. printed next to it, meaning absorbance units.",
    },
  ],
});
