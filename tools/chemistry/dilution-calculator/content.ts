import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose one dilution, the strength after a dilution, or a series of tubes.",
    "Enter the strength of your stock and pick its unit.",
    "Enter the strength and the volume you want. Units of the same kind can be mixed, such as M and mM.",
    "Read how much stock to take and how much diluent goes with it.",
  ],
  sections: [
    {
      heading: "Why C₁V₁ = C₂V₂ works",
      paragraphs: [
        "When you dilute, you add solvent but no substance. The amount of substance in the part you take is the same as in the finished solution. Strength times volume is that amount, so it has to be equal before and after.",
        "The rule holds for any unit of strength that counts per volume: M, N, g/L, mg/L and percent w/v. It also works for stocks marked 10× or 50×, where 1× is the working strength.",
      ],
      formula: [
        "C₁ × V₁ = C₂ × V₂",
        "Stock to take V₁ = C₂ × V₂ ÷ C₁",
        "Dilution factor = V₂ ÷ V₁",
      ],
    },
    {
      heading: "Worked example: 50 mM from a 1 M stock",
      paragraphs: [
        "You need 100 mL at 50 mM, which is 0.05 M. Then V₁ = 0.05 × 100 ÷ 1 = 5 mL. Take 5 mL of the stock, fill up to 100 mL, and the job is done. The factor is 20.",
        "Notice the wording. Filling up to 100 mL is right. Adding 100 mL of water to 5 mL gives 105 mL and a solution that is about 5% too weak.",
      ],
    },
    {
      heading: "Planning a serial dilution",
      paragraphs: [
        "Very large factors can't be pipetted in one step. For one part in a million you would need 1 µL in a litre. A series gets there in six easy steps of ten, with 1 mL into 9 mL each time.",
        "Any factor works. To have an equal volume left in every tube, the calculator divides the diluent by the factor minus one. For a twofold series that means equal volumes of sample and diluent.",
      ],
      table: {
        caption: "Volume to carry over for 9 mL of diluent",
        head: ["Each step weaker by", "Carry over", "After 6 tubes"],
        rows: [
          ["2×", "9 mL", "64×"],
          ["4×", "3 mL", "4,096×"],
          ["10×", "1 mL", "1,000,000×"],
        ],
      },
    },
    {
      heading: "How errors add up",
      paragraphs: [
        "Every transfer brings a small pipetting error, and in a series each tube inherits the errors of the ones before. Use a fresh tip for every step, mix well before you take the next portion, and prefer volumes in the upper half of the pipette's range. For calibration standards, separate dilutions from one stock are often better than a long chain.",
        "One warning about ratios: some people write 1:10 for one part in ten, others for one part plus ten. This page always says 1 in 10, which means one part in ten parts of the finished solution.",
      ],
    },
  ],
  useCases: [
    "Analysts who make working standards from a 1,000 mg/L stock.",
    "Microbiology labs that plan tenfold series for plate counts.",
    "Biology labs that bring 10× or 50× buffers to working strength.",
    "Plant staff who thin a cleaning or dosing solution to a set percentage.",
  ],
  faq: [
    {
      question: "How do I make a 1 in 10 dilution?",
      answer:
        "Take one part of the stock and fill up to ten parts. For 100 mL that is 10 mL of stock and about 90 mL of diluent.",
    },
    {
      question: "Can I use percent and molarity together?",
      answer:
        "Not directly, because they count different things. Convert one of them with the concentration converter first, which knows the molar mass and the density.",
    },
    {
      question: "Does it work for concentrated acids?",
      answer:
        "Yes, if you know the molarity of the bottle. Labels usually give percent by weight and density instead. The acid dilution calculator starts from those and shows the safety steps.",
    },
    {
      question: "Why does it say “diluent, about”?",
      answer:
        "Mixing can change the total volume slightly, above all with alcohols and strong acids. That is why you fill up to the mark and don't measure the diluent separately.",
    },
  ],
});
