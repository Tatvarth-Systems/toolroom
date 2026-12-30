import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the result of your measurement and its unit.",
    "Say whether the values in your formula are multiplied or added.",
    "Add a source for each thing that can be off: balance, flask, purity, repeatability, recovery.",
    "Choose what each figure is, such as a standard deviation or the limits from a data sheet.",
    "Copy the line for the report and look at the budget to see which source matters most.",
  ],
  sections: [
    {
      heading: "What the ± means",
      paragraphs: [
        "No measurement is exact. The uncertainty tells how far the true value may be from your result. It isn't a mistake, and a lab that states it isn't a worse lab. ISO/IEC 17025 asks test labs to evaluate it.",
        "You find it in three steps. First turn every source into a standard uncertainty, which works like a standard deviation. Then combine them. Because it's unlikely that all are off in the same direction, you add their squares and take the root. Last, multiply by the coverage factor k. With k = 2 the range covers about 95% of cases.",
      ],
      formula: [
        "Multiplied or divided: u ÷ y = √((u₁ ÷ x₁)² + (u₂ ÷ x₂)² + …)",
        "Added or subtracted: u = √(u₁² + u₂² + …)",
        "Expanded uncertainty: U = k × u",
      ],
    },
    {
      heading: "Which kind of figure do you have?",
      paragraphs: [
        "The same ±0.1 can mean different things. The page divides it by the number that fits, as the guide of Eurachem and CITAC describes.",
      ],
      table: {
        caption: "From a stated figure to a standard uncertainty",
        head: ["You have", "Choose", "Divided by"],
        rows: [
          ["SD of your own repeats", "Standard deviation", "1"],
          ["The mean of n repeats", "Standard deviation, with n", "√n"],
          ["Limits without more detail", "Rectangular", "√3 = 1.732"],
          ["Limits, values near the middle likely", "Triangular", "√6 = 2.449"],
          ["A calibration certificate with k = 2", "Certificate", "2"],
        ],
      },
    },
    {
      heading: "Worked example: a cadmium standard",
      paragraphs: [
        "The figures on the page come from the first example of the Eurachem guide. About 100 mg of cadmium is dissolved and made up to 100 mL. The purity is 0.9999 ± 0.0001, the weighing has a standard uncertainty of 0.05 mg, and the flask 0.07 mL.",
        "The result is 1002.7 mg/L with ±1.7 mg/L. The guide prints 1.8, because it rounds 0.86 to 0.9 before it doubles it. Look at the shares: the flask brings about two thirds and the purity almost nothing. A purer metal wouldn't help, but a better flask would.",
      ],
    },
    {
      heading: "Easy to forget",
      paragraphs: [
        "Books start with balances and flasks, yet in real samples other things weigh more. Repeatability of the whole method, recovery, the calibration line and the sampling itself often decide the result. If you have long-term data from a control sample, its SD already holds many small sources at once. Don't count them a second time.",
        "The simple sum of squares holds when the sources don't depend on each other. If the same balance error is in two weighings, or if a value appears twice in your formula, you need the full method from the guide. For a formula with both sums and products, work out the sum first and enter it as one source.",
      ],
    },
  ],
  useCases: [
    "Labs that prepare for an ISO/IEC 17025 or NABL assessment.",
    "Analysts who need a ± on a test report today.",
    "Calibration staff who combine certificate, resolution and repeatability.",
    "Students who learn how errors add up.",
  ],
  faq: [
    {
      question: "How many digits should the uncertainty have?",
      answer:
        "Two figures at most. The page rounds the expanded uncertainty to two and gives the result the same number of decimal places.",
    },
    {
      question: "What if my certificate gives another k?",
      answer:
        "Divide the stated uncertainty by that k yourself and enter it as a standard deviation. Most certificates use k = 2, but not all of them.",
    },
    {
      question: "How do I enter the resolution of a display?",
      answer:
        "Take half of the last digit as rectangular limits. A balance that shows 0.1 mg gives ±0.05 mg. For the difference of two weighings, enter it twice.",
    },
    {
      question: "Does a value with a power need extra care?",
      answer:
        "Yes. If a value is squared in your formula, its relative uncertainty counts twice. Enter it in percent and double the figure.",
    },
  ],
});
