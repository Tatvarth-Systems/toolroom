import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the areas of the repeated injections of your standard.",
    "Choose whether widths were measured at half height or at the baseline.",
    "Enter the retention time and width of your peak, and its width at 5% of the height.",
    "Add the nearest other peak for the resolution.",
    "Set the limits of your method and see which ones are met.",
  ],
  sections: [
    {
      heading: "What system suitability shows",
      paragraphs: [
        "A system suitability test proves that pump, column, detector and mobile phase work well enough today. You run it before the samples and often again at the end. If it fails, results from that run don't count, however good they look.",
        "Plates tell how sharp the peaks are, tailing how symmetrical, resolution how well two peaks are apart. The RSD of repeated injections shows whether the injector and detector repeat. Each finds a different fault, so methods ask for several of them.",
      ],
      formula: [
        "Plate number N = 5.54 × (t ÷ width at half height)²",
        "Resolution = 1.18 × (t₂ − t₁) ÷ (sum of both widths at half height)",
        "Tailing or symmetry factor = width at 5% ÷ (2 × front part)",
        "Retention factor k = (t − t₀) ÷ t₀",
      ],
    },
    {
      heading: "Half height or baseline?",
      paragraphs: [
        "The harmonised chapter of the US, European and Japanese pharmacopoeias measures widths at half height, with the factors 5.54 and 1.18. Older methods draw tangents down to the baseline and use 16 and 2. For a perfect peak both give the same answer. For a tailing peak they don't, so keep to the one in your method.",
      ],
    },
    {
      heading: "How large may the RSD be?",
      paragraphs: [
        "Most methods state a limit, often 2.0% or 1.0%. When a monograph for a pure substance states none, the harmonised chapter gives a maximum that depends on the upper assay limit and on the number of injections. Fewer injections mean a stricter limit.",
      ],
      table: {
        caption: "Highest RSD in % for the assay of a pure substance",
        head: ["Upper assay limit", "3 inj.", "4 inj.", "5 inj.", "6 inj."],
        rows: [
          ["101.0%", "0.21", "0.30", "0.37", "0.42"],
          ["101.5%", "0.31", "0.44", "0.55", "0.64"],
          ["102.0%", "0.41", "0.59", "0.73", "0.85"],
          ["103.0%", "0.62", "0.89", "1.10", "1.27"],
        ],
      },
    },
    {
      heading: "When a limit isn't met",
      paragraphs: [
        "Few plates and rising pressure point to a worn or dirty column, or to too much tubing. Tailing of a basic substance often comes from the column or from a wrong pH of the [buffer](/tools/buffer-calculator). Drifting retention times mean the mobile phase or the temperature hasn't settled. A large RSD with stable times points to the injector, a leak or air in the syringe.",
        "Note the cause and what you did before you inject again. Repeating until it passes isn't a fix. If the RSD looks odd because of one value, the [replicate checker](/tools/replicate-results-checker) tests for an outlier, but a method rarely lets you drop an injection.",
        "The limits filled in here are examples. Unless stated otherwise, the harmonised chapter asks for a symmetry factor of 0.8 to 1.8 for the peak that you measure. Your monograph or validated method decides.",
      ],
    },
  ],
  useCases: [
    "Analysts who check a run before they release the sequence.",
    "Labs whose data system reports other parameters than the method asks for.",
    "Method developers who compare columns.",
    "Students who learn what plates and resolution mean.",
  ],
  faq: [
    {
      question: "What is a good number of theoretical plates?",
      answer:
        "Many methods ask for at least 2,000. Modern columns reach several times that. The number depends on the substance and the column, so compare it with earlier runs of the same method.",
    },
    {
      question: "What resolution do two peaks need?",
      answer:
        "At 1.5 two peaks of similar size are separated down to the baseline. Many methods ask for 2.0, which leaves room for an ageing column or a small peak next to a large one.",
    },
    {
      question: "Is tailing factor the same as symmetry factor?",
      answer:
        "Yes. The harmonised pharmacopoeia chapter treats them as one: the width at 5% of the height divided by twice the front part. The asymmetry factor at 10% of the height is a different figure.",
    },
    {
      question: "How many injections do I need for the RSD?",
      answer:
        "Your method says. Five is common when the limit is 2.0% or less, and six when it is higher. The formula of the pharmacopoeia covers three to six.",
    },
  ],
});
