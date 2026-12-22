import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the first number as a fraction, a mixed number such as 1 1/2, or a decimal.",
    "Pick +, −, × or ÷ and type the second number.",
    "Read the answer as a mixed number, a fraction, a decimal and a percentage.",
    "Leave the second box blank to simplify a fraction or turn a decimal into one.",
  ],
  sections: [
    {
      heading: "Adding and subtracting",
      paragraphs: [
        "You can only add pieces of the same size. Before adding 1/2 and 2/3, both have to be cut into the same pieces, and the smallest size that suits both is sixths: 3/6 and 4/6. Now add the tops to get 7/6. The bottom stays as it is, because it only says how big each piece is.",
        "Adding tops and bottoms separately is the classic mistake. It would make 1/2 + 1/2 equal 2/4, which is a half and not a whole.",
      ],
      formula: ["1/2 + 2/3 = 3/6 + 4/6 = 7/6 = 1 1/6"],
    },
    {
      heading: "Multiplying and dividing",
      paragraphs: [
        "Multiplying needs no common bottom. Multiply the tops, multiply the bottoms, then simplify. Half of three quarters is 1/2 × 3/4 = 3/8.",
        "To divide, turn the second fraction upside down and multiply. It looks like a trick, but it answers a plain question. How many quarters fit into a half? Two, and 1/2 × 4/1 is 2.",
      ],
      formula: ["3/4 ÷ 2/5 = 3/4 × 5/2 = 15/8 = 1 7/8"],
    },
    {
      heading: "Mixed numbers and simplest form",
      paragraphs: [
        "A mixed number such as 2 1/3 is 2 wholes and a third, or 7/3. The calculator turns mixed numbers into plain fractions first, because the sums are easier that way, and turns the answer back at the end.",
        "To simplify, divide the top and bottom by the largest number that goes into both. For 18/24 that is 6, giving 3/4. The [HCF and LCM calculator](/tools/hcf-lcm-calculator) shows how to find it.",
      ],
    },
    {
      heading: "Fractions and decimals",
      paragraphs: [
        "A decimal is a fraction with 10, 100 or 1,000 underneath, so 0.375 is 375/1000, which simplifies to 3/8. Going the other way, some decimals never end. One third is 0.333 and so on for ever, written here as 0.(3), with the repeating digits in brackets.",
        "The working uses whole numbers all the way through, so 0.1 + 0.2 gives exactly 3/10. Nothing is rounded except the percentage.",
      ],
      table: {
        caption: "Fractions you meet often",
        head: ["Fraction", "Decimal", "Percentage"],
        rows: [
          ["1/8", "0.125", "12.5%"],
          ["1/6", "0.1(6)", "16.6667%"],
          ["1/4", "0.25", "25%"],
          ["1/3", "0.(3)", "33.3333%"],
          ["3/8", "0.375", "37.5%"],
          ["2/3", "0.(6)", "66.6667%"],
          ["5/8", "0.625", "62.5%"],
          ["7/8", "0.875", "87.5%"],
        ],
      },
    },
  ],
  useCases: [
    "Checking homework one step at a time.",
    "Doubling or halving a recipe written in fractions of a cup.",
    "Adding tape measure readings in eighths and sixteenths of an inch.",
    "Preparing worked examples for a class.",
  ],
  faq: [
    {
      question: "How do I type a mixed number?",
      answer:
        "Put a space between the whole number and the fraction, as in 2 1/3. For a negative, put the minus sign in front: -2 1/3.",
    },
    {
      question: "What is 1/2 + 1/3?",
      answer: "5/6. In sixths, that is 3/6 plus 2/6.",
    },
    {
      question: "How do I turn a decimal into a fraction?",
      answer:
        "Type the decimal in the first box and clear the second. For 0.375 the answer is 3/8.",
    },
    {
      question: "Which is larger, 3/5 or 5/8?",
      answer:
        "5/8. As decimals they are 0.6 and 0.625. The result also says which of your two numbers is larger.",
    },
    {
      question: "What do the brackets in a decimal mean?",
      answer:
        "The digits inside repeat for ever. So 0.1(6) is 0.1666 and so on, which is exactly 1/6.",
    },
  ],
});
