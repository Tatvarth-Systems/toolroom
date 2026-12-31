import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose BOD, COD or the plan for your BOD bottles.",
    "For BOD, enter the sample in each bottle and the oxygen at the start and the end.",
    "If your dilution water was seeded, enter the seed control too.",
    "For COD, enter the FAS used for the blank and for the sample.",
    "Read the result, and check which bottles count and why.",
  ],
  sections: [
    {
      heading: "How BOD is worked out",
      paragraphs: [
        "BOD tells how much oxygen microbes need to eat what is in the water. You fill a bottle with a little sample and a lot of dilution water, measure the oxygen, keep it dark and warm, and measure again. The oxygen that is gone, times the dilution, is the BOD.",
        "Most of the world waits 5 days at 20°C. India's IS 3025 (Part 44) uses 3 days at 27°C instead, which suits a warm country. The sum is the same, but always write the test next to the result, because the two aren't the same method.",
      ],
      formula: [
        "BOD (mg/L) = (Start − End − Seed) × Bottle (mL) ÷ Sample (mL)",
        "Seed = Oxygen used in the control ÷ Seed in it × Seed in each bottle",
      ],
    },
    {
      heading: "Which bottles count",
      paragraphs: [
        "A bottle is only trusted if it used at least 2 mg/L of oxygen and still has at least 1 mg/L at the end. If less was used, the meter's own error is too big. If less is left, the microbes may have run out of air and stopped early. The calculator marks such bottles and takes the mean of the others.",
        "If no bottle passes, it reports a bound instead, such as less than 120 mg/L. That is honest, but it means that the test needs other volumes next time.",
      ],
    },
    {
      heading: "How much sample to take",
      paragraphs: [
        "Set up three or more dilutions, because you don't know the answer yet. The table is for 300 mL bottles that start with 8 mg/L of oxygen. The first volume just reaches the 2 mg/L, and the last one just leaves 1 mg/L.",
      ],
      table: {
        caption: "Sample for a 300 mL BOD bottle",
        head: ["Expected BOD (mg/L)", "At least (mL)", "At most (mL)"],
        rows: [
          ["5", "120", "300"],
          ["20", "30", "105"],
          ["50", "12", "42"],
          ["100", "6", "21"],
          ["200", "3", "10.5"],
          ["500", "1.2", "4.2"],
          ["1000", "0.6", "2.1"],
        ],
      },
    },
    {
      heading: "COD by titration",
      paragraphs: [
        "COD uses hot dichromate and acid instead of microbes, and takes hours instead of days. What is left of the dichromate is titrated with ferrous ammonium sulphate (FAS). The sample uses up dichromate, so it needs less FAS than the blank. Both IS 3025 (Part 58) and Standard Methods 5220 work this way.",
        "Check the strength of the FAS every day, as air weakens it. Chloride also uses up dichromate. Mercury sulphate holds it back, up to a point. Collect the waste, since it holds mercury, silver and chromium. If a vial turns green, the sample is too strong: dilute it and enter how many times.",
      ],
      formula: [
        "COD (mg/L) = (Blank − Sample) × FAS (N) × 8000 × Dilution ÷ Sample (mL)",
      ],
    },
  ],
  useCases: [
    "Operators of sewage and effluent plants who follow inlet and outlet.",
    "Labs that need a second sum beside their worksheet.",
    "Environment engineering students with a lab record to finish.",
    "New analysts choosing volumes for an unknown effluent.",
  ],
  faq: [
    {
      question: "Why is COD always higher than BOD?",
      answer:
        "Dichromate burns nearly everything organic, and microbes eat only what they can digest in a few days. If your BOD is higher than your COD, one of the two is wrong.",
    },
    {
      question: "What does the 8000 in the COD formula stand for?",
      answer:
        "Oxygen has an equivalent weight of 8 g. Times 1000, it turns grams into milligrams for a litre. With 0.1 N FAS, 1 mL less for a 20 mL sample means 40 mg/L of COD.",
    },
    {
      question: "How do I check that my tests work?",
      answer:
        "For COD, dissolve 425 mg of dried potassium hydrogen phthalate in a litre: it should read 500 mg/L. For BOD, a 2% dilution of the glucose and glutamic acid solution should give 198 ± 30.5 mg/L after 5 days at 20°C. India's 1993 text for 3 days at 27°C asks for 200 ± 37 mg/L.",
    },
    {
      question: "When do I need seed?",
      answer:
        "When the sample has too few live microbes of its own, as after chlorination, strong heat or an extreme pH. Settled sewage or a bought seed brings them back, and its own oxygen use is subtracted.",
    },
  ],
});
