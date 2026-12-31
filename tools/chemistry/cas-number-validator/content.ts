import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste one CAS number, or a column from Excel.",
    "Look at the result: valid, wrong, or not a CAS number.",
    "For a wrong one, compare the number with the bottle or the data sheet.",
    "Copy the table back into your spreadsheet.",
  ],
  sections: [
    {
      heading: "How a CAS number is built",
      paragraphs: [
        "Every substance in the CAS Registry has a number of its own. It has three parts: two to seven digits, then two digits, then one check digit. The digits don't describe the substance. They are handed out in order, so acetone and acetic acid have numbers that have nothing in common.",
        "The last digit is worked out from the others. That is how a computer notices most typing mistakes without a database.",
      ],
      formula: [
        "Take the digits before the last one, from right to left",
        "Multiply them by 1, 2, 3 and so on, and add up",
        "Check digit = last digit of the sum",
      ],
    },
    {
      heading: "Worked example: water",
      paragraphs: [
        "The number of water is 7732-18-5. From the right, the digits before the check digit are 8, 1, 2, 3, 7 and 7. The sum is 8×1 + 1×2 + 2×3 + 3×4 + 7×5 + 7×6 = 105. It ends in 5, and so does the number. Had someone typed 7723-18-5, the sum would be 104 and the mistake would show.",
      ],
    },
    {
      heading: "Common chemicals and their numbers",
      paragraphs: [
        "Salts with water in the crystal have another number than the dry salt. Mixing these up is a frequent mistake in purchase lists, and no check digit can find it, as both numbers are valid.",
      ],
      table: {
        caption: "CAS numbers of common lab chemicals",
        head: ["Chemical", "CAS number"],
        rows: [
          ["Sulfuric acid", "7664-93-9"],
          ["Hydrochloric acid", "7647-01-0"],
          ["Sodium hydroxide", "1310-73-2"],
          ["Methanol", "67-56-1"],
          ["Copper(II) sulfate", "7758-98-7"],
          ["Copper(II) sulfate pentahydrate", "7758-99-8"],
          ["Sodium carbonate", "497-19-8"],
          ["Sodium carbonate decahydrate", "6132-02-1"],
        ],
      },
    },
    {
      heading: "What the check can and can't find",
      paragraphs: [
        "It finds about nine in ten single wrong digits and nearly every swap of two neighbours. It doesn't tell you that a number has really been given out, or that it belongs to the name beside it. For that, look the number up on CAS Common Chemistry or PubChem. For about 120 common lab chemicals, the page shows the name that goes with the number, so you can compare it yourself.",
        "Excel can turn some CAS numbers into dates. Format the column as text before you paste. Numbers that lost their hyphens are read as well, along with long dashes and leading zeros.",
      ],
    },
  ],
  useCases: [
    "Check a price list of a thousand chemicals before it goes into the system.",
    "Make sure that the numbers in section 3 were typed without a slip.",
    "Catch a wrong digit before customs does.",
  ],
  faq: [
    {
      question: "Does valid mean that the substance exists?",
      answer:
        "Not quite. It means that the form and the check digit are right. One in ten made-up numbers passes too. Look the number up in a database to be sure of the substance.",
    },
    {
      question: "How many numbers can I check at once?",
      answer:
        "Up to 5,000 in one paste. The table on the page shows the first 500, and the copy button takes all of them. Numbers that appear more than once are listed once with a count.",
    },
    {
      question: "Can one substance have two CAS numbers?",
      answer:
        "Hydrates, isomers, salts and mixtures have numbers of their own. Some old numbers were also replaced. If two sources differ, first check whether they mean the same form.",
    },
    {
      question: "Are my numbers sent to CAS?",
      answer:
        "No. The check is a small sum in your browser. The page isn't connected to CAS, which is a division of the American Chemical Society and runs the registry.",
    },
  ],
});
