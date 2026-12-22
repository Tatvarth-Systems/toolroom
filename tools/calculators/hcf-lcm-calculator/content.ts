import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type two or more whole numbers, separated by commas or spaces.",
    "Read the HCF and the LCM. HCF is also called GCD or GCF.",
    "Look at the prime factors listed for each number. A prime number is marked as Prime.",
    "Follow the working to see how the shared and highest powers give each answer.",
  ],
  sections: [
    {
      heading: "What HCF and LCM tell you",
      paragraphs: [
        "The highest common factor is the largest number that divides all of yours exactly. The lowest common multiple is the smallest number that all of yours divide into. For 12 and 18 the HCF is 6 and the LCM is 36.",
        "The HCF is never bigger than the smallest number, and the LCM is never smaller than the biggest. If your answers break that rule, you have swapped them.",
      ],
    },
    {
      heading: "The prime factor method",
      paragraphs: [
        "Break each number into primes. For the HCF, take the primes that appear in every number, each with its lowest power. For the LCM, take every prime that appears anywhere, each with its highest power.",
        "For 12, 18 and 30, the shared primes are 2 and 3, so the HCF is 6. The highest powers are 2², 3² and 5, so the LCM is 180.",
      ],
      formula: [
        "12 = 2² × 3",
        "18 = 2 × 3²",
        "30 = 2 × 3 × 5",
        "HCF = 2 × 3 = 6",
        "LCM = 2² × 3² × 5 = 180",
      ],
    },
    {
      heading: "A faster way for big numbers",
      paragraphs: [
        "Prime factors are slow to find by hand for large numbers. Euclid's method needs only division. Divide the larger by the smaller, then divide the smaller by the remainder, and carry on until nothing is left. The last number you divided by is the HCF.",
      ],
      formula: [
        "48 ÷ 18 leaves 12",
        "18 ÷ 12 leaves 6",
        "12 ÷ 6 leaves 0, so the HCF is 6",
      ],
    },
    {
      heading: "The product rule and its limit",
      paragraphs: [
        "For two numbers, HCF × LCM equals the numbers multiplied together: 6 × 36 = 12 × 18 = 216. It is a quick check, and it finds the LCM if you know the HCF.",
        "The rule fails for three or more. For 12, 18 and 30 the HCF times the LCM is 1,080, but the numbers multiply to 6,480. Exam questions like to test this.",
      ],
    },
    {
      heading: "Which one does the question want?",
      paragraphs: [
        "Look for the direction. If you are cutting or sharing things into equal parts and want the largest size, use the HCF. The biggest square tile that fits a 360 by 240 cm floor without cutting is 120 cm. If things repeat and you want to know when they next meet, use the LCM. Bells that ring every 6, 8 and 12 minutes ring together every 24 minutes.",
        "The LCM is also what you need to add fractions, as the [fraction calculator](/tools/fraction-calculator) shows.",
      ],
    },
  ],
  useCases: [
    "Checking HCF and LCM homework with the working shown.",
    "Finding a common bottom for adding fractions.",
    "Planning events or shifts that repeat on different cycles.",
    "Finding out if a number is prime, or breaking it into prime factors.",
  ],
  faq: [
    {
      question: "Is HCF the same as GCD?",
      answer:
        "Yes. Highest common factor, greatest common divisor and greatest common factor are three names for the same number.",
    },
    {
      question: "What is the LCM of 4, 6 and 8?",
      answer: "24. It is the smallest number that 4, 6 and 8 all divide into.",
    },
    {
      question: "What does an HCF of 1 mean?",
      answer:
        "The numbers have no factor in common except 1. They are called coprime. The numbers themselves need not be prime: 8 and 15 are coprime.",
    },
    {
      question: "Can I find the HCF of decimals?",
      answer:
        "Not directly. Multiply every number by 10, 100 or more until all are whole, find the HCF, then divide it by the same amount.",
    },
    {
      question: "How large can the numbers be?",
      answer:
        "Each number can be up to 1 trillion, and you can enter up to 20. The LCM can be far longer, and it is shown in full.",
    },
  ],
});
