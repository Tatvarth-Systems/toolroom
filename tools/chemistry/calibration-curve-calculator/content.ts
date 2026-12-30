import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your standards, one pair in each line: concentration first, then the signal.",
    "Enter the signals of your samples below.",
    "Choose whether the line is fitted freely or forced through zero, and whether low standards count more.",
    "Add the dilution of the samples, if you diluted them.",
    "Read the results in the table and save the chart as a picture or PDF.",
  ],
  sections: [
    {
      heading: "What the calculator does with your standards",
      paragraphs: [
        "It draws the straight line that comes closest to all points, by the method of least squares. To read a sample, it goes from the signal to the line and down to the concentration.",
        "The arithmetic is tested against certified reference datasets from NIST, the standards institute of the United States, and agrees with them to nine digits and more.",
      ],
      formula: [
        "Signal = Slope × Concentration + Intercept",
        "Concentration = (Signal − Intercept) ÷ Slope × Dilution",
        "Detection limit = 3.3 × σ ÷ Slope",
        "Quantitation limit = 10 × σ ÷ Slope",
      ],
    },
    {
      heading: "Detection and quantitation limits",
      paragraphs: [
        "The detection limit (LOD) is the smallest amount that you can tell apart from nothing. The quantitation limit (LOQ) is the smallest amount that you can report as a figure. Guideline ICH Q2 allows several ways to find them. This page uses the one based on the line, where σ is the residual standard deviation.",
        "For this purpose the guideline asks for a calibration with standards close to the limit. If you use standards from 10 to 100 to state a limit near 0.5, the figure is only a guess. Confirm it by measuring samples at that level.",
      ],
    },
    {
      heading: "R² is not enough",
      paragraphs: [
        "An R² of 0.999 looks perfect, but it can hide a bent curve or a poor low standard. Look at the last table, where each standard is read back from the line. If the recoveries go down and up again in a pattern, the response isn't straight. If only the lowest standards are off, try the weights.",
        "With equal weights, a small percent error at 100 pulls the line more than a large percent error at 1. Weights of 1/x or 1/x² put this right and are common in chromatography over a wide range. They need standards above zero, so the blank has to be left out.",
      ],
    },
    {
      heading: "Should the line go through zero?",
      paragraphs: [
        "Only if your method says so. Zero concentration should give zero signal in theory, but stray light, a dirty cell or an impure solvent often add a little. A forced line hides this and shifts the low results. Leave the intercept free, and look at how large it is compared with your lowest standard.",
      ],
    },
  ],
  useCases: [
    "Water labs that read iron, nitrate or phosphate from a photometer.",
    "HPLC and GC analysts who check the line of a sequence without opening a spreadsheet.",
    "Method developers who need a first estimate of LOD and LOQ.",
    "Students who need a clean calibration chart for a lab report.",
  ],
  faq: [
    {
      question: "How many standards do I need?",
      answer:
        "Three are the least for this page. ICH Q2 recommends at least five concentrations to show that a method is linear. Follow your method for routine work.",
    },
    {
      question: "Can I paste from Excel?",
      answer:
        "Yes. Copy two columns next to each other and paste them. A heading in the first line is skipped.",
    },
    {
      question: "What does ± 1 SD mean?",
      answer:
        "It is the standard deviation of the concentration read from the line, for a single measurement. It is smallest near the middle of your standards. It doesn't include errors from sampling or sample preparation.",
    },
    {
      question: "Why are no limits shown with weights?",
      answer:
        "The formula with 3.3 and 10 assumes the same scatter at every level. With weights that isn't so, and the figure would mislead.",
    },
  ],
});
