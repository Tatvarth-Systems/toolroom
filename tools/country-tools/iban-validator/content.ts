import { defineContent } from "@/catalog/types";

import { countryName, ibanLength } from "../_kit/iban";

/** Countries people send money to most, for the table of lengths. */
const LISTED =
  "NO BE DK FI NL SI AT EE LT LU HR LV LI CH BG DE GE IE BH GB ME RS AE IL AD CZ RO SA SK ES SE PT TR IS FR GR IT MC CY HU PL MT";

export const content = defineContent({
  howTo: [
    "Paste the IBAN. Spaces, dashes and small letters don't matter.",
    "Read the result. If something is wrong, it says what, such as a missing digit.",
    "To check many, paste one on each line or a column from your spreadsheet.",
    "Copy the IBAN with clean spacing, or save the checked list as CSV.",
  ],
  sections: [
    {
      heading: "What an IBAN is made of",
      paragraphs: [
        "An IBAN is a bank account number with a country and a safety check in front. The first two letters are the country, the next two digits are the check, and the rest is the bank and account in the form that country uses.",
        "Take `DE89 3704 0044 0532 0130 00`, an example that is printed in many guides. `DE` is Germany, `89` are the check digits, `37040044` is the bank and `0532013000` the account.",
      ],
    },
    {
      heading: "How the check digits catch mistakes",
      paragraphs: [
        "Move the first four characters to the end, turn letters into numbers (A is 10, B is 11 and so on up to Z, 35) and divide by 97. For a correct IBAN, the remainder is always 1. One wrong digit never passes, and nearly all swapped digits are caught as well. That is why a bank can refuse a mistyped IBAN before any money moves.",
      ],
      formula: ["(bank and account + country + check digits) mod 97 = 1"],
    },
    {
      heading: "What a valid IBAN doesn't tell you",
      paragraphs: [
        "It means the number is written correctly. It doesn't mean the account is open, or that it belongs to the person who sent it. Only a bank can say that. Many banks in Europe now compare the name with the account before you send a transfer, so read that message.",
        "Be careful when a supplier emails you new bank details. A swindler's IBAN is valid too. Call the supplier on a number you already have.",
      ],
    },
    {
      heading: "IBAN length by country",
      paragraphs: [
        "The length is fixed for each country and goes from 15 characters in Norway to 33 in Russia. If yours has another length, a character was lost or added on the way. Count without the spaces, which are only there to make it easier to read.",
      ],
      table: {
        caption: "Number of characters in an IBAN, without spaces",
        head: ["Country", "Starts with", "Characters"],
        rows: LISTED.split(" ").map((code) => [
          countryName(code),
          code,
          String(ibanLength(code)),
        ]),
      },
    },
  ],
  useCases: [
    "Accounts teams that check supplier details before a payment run.",
    "Payroll staff with a list of new employees' bank accounts.",
    "Freelancers who want to be sure of the IBAN on their own invoice.",
    "Anyone who copied an IBAN by hand from a letter.",
  ],
  faq: [
    {
      question: "Is it safe to paste an IBAN here?",
      answer:
        "Yes. The check runs in your browser and nothing is sent or stored. The same goes for lists.",
    },
    {
      question: "Do the US, Canada, Australia or India use IBANs?",
      answer:
        "No. For an account there, you need the account number, the SWIFT code of the bank and often a local code, such as a routing number in the US or an IFSC in India.",
    },
    {
      question: "Can I find the bank or the SWIFT code from the IBAN?",
      answer:
        "The tool shows the bank code inside the IBAN when the country has one. Turning it into a name or a SWIFT code needs each country's bank list, which this tool doesn't have.",
    },
    {
      question: "What happens if I pay to a wrong IBAN?",
      answer:
        "If the number isn't valid, your bank usually refuses the transfer. If it is valid but belongs to someone else, the money may arrive there. Call your bank at once, because getting it back takes time and isn't certain.",
    },
    {
      question: "Why are there letters in the middle of some IBANs?",
      answer:
        "Some countries put a short bank name there. In the UK and the Netherlands it is four letters, as in `NL91 ABNA 0417 1643 00`. In others, such as Germany, there are only digits after the country.",
    },
  ],
});
