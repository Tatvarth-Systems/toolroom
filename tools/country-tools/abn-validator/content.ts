import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type an ABN, with or without spaces.",
    "To check many, paste a list with one on each line.",
    "Read whether the digits fit together, and what is wrong if they don't.",
    "Download the CSV if you checked a list.",
    "Look up the number on ABN Lookup to see who holds it.",
  ],
  sections: [
    {
      heading: "What an ABN is made of",
      paragraphs: [
        "An Australian Business Number has 11 digits. The first two are check digits, worked out from the other nine. If someone types one digit wrong or swaps two neighbours, the check digits stop matching. That is how a mistake shows up without looking anything up.",
        "It is written with spaces as 2, 3, 3 and 3 digits, such as 51 824 753 556. Spaces, dots and hyphens make no difference to the check, and you can leave the letters ABN in front.",
      ],
    },
    {
      heading: "The check, step by step",
      paragraphs: [
        "The Australian Business Register publishes the method. Here it is with the Register's own example, 51 824 753 556.",
      ],
      formula: [
        "1. Take 1 from the first digit: 5 becomes 4",
        "2. Multiply the digits by 10, 1, 3, 5, 7, 9, 11, 13, 15, 17 and 19",
        "3. Add the results: 534",
        "4. Divide by 89: 534 ÷ 89 = 6, with nothing left over, so the number is valid",
      ],
    },
    {
      heading: "What this check can't tell you",
      paragraphs: [
        "A number can pass and still be no use to you. It might belong to another business, be cancelled, or never have been issued. The check proves only that the digits fit together.",
        "Before you pay a new supplier, search for the number on ABN Lookup, which is free. It shows the name behind the ABN, whether it is active and whether the business is registered for GST. Make sure the name matches the invoice. A false invoice can carry a real ABN.",
      ],
    },
    {
      heading: "ABN and ACN",
      paragraphs: [
        "A company also has an Australian Company Number, the ACN, which has nine digits. A company's ABN is often its ACN with two digits added in front. If you type nine digits here, the tool shows the ABN such a company would have.",
        "Sole traders, partnerships and trusts have an ABN but no ACN. For them the last nine digits mean nothing on their own.",
      ],
      table: {
        caption: "The two numbers side by side",
        head: ["Number", "Digits", "Who has one"],
        rows: [
          ["ABN", "11", "Any registered business, including sole traders"],
          ["ACN", "9", "Companies only"],
        ],
      },
    },
    {
      heading: "Cleaning up a supplier list",
      paragraphs: [
        "Paste a column from a spreadsheet and the tool checks up to 5,000 numbers at once. It marks the ones that fail, says why, and flags repeats. The CSV has the numbers in the standard spacing, ready to put back. If you also deal with Indian suppliers, the [GSTIN validator](/tools/gstin-validator) does the same for GST numbers.",
      ],
    },
  ],
  useCases: [
    "Accounts staff adding a new supplier.",
    "Bookkeepers tidying a contact list before moving to new software.",
    "Sole traders checking the ABN on their invoice template.",
    "Developers testing a form that asks for an ABN.",
    "Buyers looking over an invoice that seems odd.",
  ],
  faq: [
    {
      question: "How do I know if an ABN is real?",
      answer:
        "First check that the digits fit together, which this tool does. Then search for it on ABN Lookup to see the holder's name and whether it's active. Only the second step proves that the number was issued.",
    },
    {
      question: "How many digits does an ABN have?",
      answer:
        "Eleven. If you have nine, it is probably an ACN, which is the number of a company.",
    },
    {
      question: "Can I work out a company's ABN from its ACN?",
      answer:
        "Usually. Many company ABNs are the ACN with two check digits in front. Type the nine digits to see the result, then confirm it on ABN Lookup, since not every company follows the pattern.",
    },
    {
      question: "Does a valid ABN mean the business is registered for GST?",
      answer:
        "No. A business can have an ABN without being registered for GST. ABN Lookup shows the GST status.",
    },
    {
      question: "Is my supplier list uploaded?",
      answer:
        "No. The check is plain arithmetic, done on your own device. The list never leaves your browser.",
    },
    {
      question: "Why does my ABN fail here?",
      answer:
        "Look for a missing digit, two swapped digits, or a letter O in place of a zero. If it still fails, compare it with the notice you got when you registered.",
    },
  ],
});
