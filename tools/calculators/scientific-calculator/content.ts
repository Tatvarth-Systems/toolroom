import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the whole sum, such as 2 × sin(30) + √(16), or tap it in on the keypad. On a keyboard, use * and / for × and ÷.",
    "Watch the answer update as you type. A missing closing bracket at the end is filled in for you.",
    "Choose Degrees or Radians before using sin, cos or tan.",
    "Press = or Enter to keep the answer in the history.",
    "Start the next sum with + or × to carry on from the last answer, or use Ans anywhere in it.",
  ],
  sections: [
    {
      heading: "The order it works in",
      paragraphs: [
        "Brackets come first, then powers and roots, then × and ÷ from left to right, then + and −. So 2 + 3 × 4 is 14. If you want 20, write (2 + 3) × 4.",
        "Two cases catch people out. A minus sign waits for the power, so −2² is −4, while (−2)² is 4. Powers stack from the right, so 2^3^2 is 2^9, which is 512. You can leave out × before a bracket or a letter, as in 2π or 3(4 + 1). It counts as ordinary multiplication, so 1/2π means half of π.",
      ],
    },
    {
      heading: "Degrees or radians",
      paragraphs: [
        "If a trig answer looks wrong, check this switch first. sin(30) is 0.5 in degrees and about −0.988 in radians. School geometry mostly uses degrees. Calculus, physics formulas and most programming languages use radians.",
        "The inverse keys answer in the same unit, so sin⁻¹(0.5) is 30 in degrees.",
      ],
      formula: ["Radians = Degrees × π ÷ 180"],
      table: {
        caption: "Trig values worth knowing",
        head: ["Angle", "sin", "cos", "tan"],
        rows: [
          ["0°", "0", "1", "0"],
          ["30°", "0.5", "0.8660", "0.5774"],
          ["45°", "0.7071", "0.7071", "1"],
          ["60°", "0.8660", "0.5", "1.7321"],
          ["90°", "1", "0", "no value"],
        ],
      },
    },
    {
      heading: "What you can type",
      paragraphs: [
        "Everything on the keypad has a typed form, which is quicker on a computer. Capital letters don't matter, and neither do spaces around signs and numbers. Don't put a space inside a number. If a sum can't be worked out, the display says what is wrong, such as a division by zero or a bracket too many.",
      ],
      table: {
        caption: "Functions and how to type them",
        head: ["To get", "Type", "Example"],
        rows: [
          ["Square and cube root", "`sqrt` `cbrt`", "`sqrt(2)`"],
          ["Any power or root", "`^`", "`32^(1/5)` = 2"],
          ["Log base 10 and natural log", "`log` `ln`", "`log(1000)` = 3"],
          ["Log in another base", "`log(x, base)`", "`log(8, 2)` = 3"],
          ["Inverse trig", "`asin` `acos` `atan`", "`atan(1)` = 45"],
          ["Factorial", "`!`", "`5!` = 120"],
          ["Combinations, permutations", "`nCr` `nPr`", "`nCr(5, 2)` = 10"],
          ["Remainder", "`mod`", "`17 mod 5` = 2"],
          ["Powers of ten", "`e` and a number", "`6.02e23`"],
        ],
      },
    },
    {
      heading: "How the percent key behaves",
      paragraphs: [
        "After + or −, a percentage applies to what comes before it, as on a shop calculator: 200 + 10% is 220. Anywhere else it means divide by 100, so 200 × 10% is 20. For percentage changes and working backwards, the [percentage calculator](/tools/percentage-calculator) explains each step.",
      ],
    },
    {
      heading: "Accuracy",
      paragraphs: [
        "Answers are shown to 12 significant digits, and whole numbers of up to 15 digits in full. Tiny leftovers from computer arithmetic are cleaned up, so 0.1 + 0.2 gives 0.3 and sin(180) gives 0. For exact fractions, use the [fraction calculator](/tools/fraction-calculator).",
      ],
    },
  ],
  useCases: [
    "Working through trigonometry, physics or chemistry problems.",
    "Checking a long sum in one line instead of writing down each part.",
    "Counting combinations in probability questions.",
    "Using a full calculator on a computer or phone that only has a basic one.",
  ],
  faq: [
    {
      question: "Why does sin(30) give −0.988?",
      answer:
        "The calculator is set to radians. Switch to Degrees and it gives 0.5.",
    },
    {
      question: "What is the difference between log and ln?",
      answer:
        "log is base 10, and ln is base e, about 2.718. For any other base, type log(x, base).",
    },
    {
      question: "How do I calculate a cube root or fifth root?",
      answer:
        "Use ∛ for a cube root. For others, raise to a fraction: the fifth root of 32 is 32^(1/5), which is 2.",
    },
    {
      question: "Is my history saved?",
      answer:
        "Only while the page is open. It isn't stored or sent anywhere, and reloading the page clears it. The last 20 answers are kept.",
    },
    {
      question: "Why is there no answer for tan(90)?",
      answer:
        "Because tan is sin divided by cos, and cos(90°) is 0. The page says so instead of showing a huge number.",
    },
    {
      question: "Can I use it in an exam?",
      answer:
        "That is up to your exam board. Most allow only approved handheld calculators, so use this one for practice.",
    },
  ],
});
