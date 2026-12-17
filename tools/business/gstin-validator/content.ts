import { defineContent } from "@/catalog/types";
import { GST_STATES } from "@/lib/gstin";

/** State code rows for the reference table, two states to a row to keep it short. */
const stateRows = (): string[][] => {
  const states = Object.entries(GST_STATES).sort(([a], [b]) =>
    a.localeCompare(b),
  );
  const half = Math.ceil(states.length / 2);
  return states
    .slice(0, half)
    .map((state, index) => [...state, ...(states[index + half] ?? ["", ""])]);
};

export const content = defineContent({
  howTo: [
    "Type or paste a GSTIN. Spaces, hyphens and small letters are fine.",
    "Read the result: the state, PAN and registration type if it is well formed, or what is wrong if it isn't.",
    "To check many at once, paste a column from your spreadsheet with one number on each line.",
    "Download the results as a CSV and send the bad ones back to your vendors.",
    "For numbers that matter, confirm on the GST portal that the registration is active.",
  ],
  sections: [
    {
      heading: "What this can and can't tell you",
      paragraphs: [
        "A GSTIN has its own built-in check. This tool tests that check, along with the state code and the PAN inside the number. It catches typing mistakes: a wrong letter, two characters swapped, an O in place of a zero.",
        "It can't tell you whether the number was ever issued, whose it is, or whether it has been cancelled. Only the government's own records can. Before claiming a large input tax credit or paying a new supplier, look the number up with Search Taxpayer on the GST portal. It is free and shows the legal name and status.",
      ],
    },
    {
      heading: "How a GST number is built",
      paragraphs: [
        "Every regular GSTIN has 15 characters, and each part means something. Take the made-up number `27AAACT0000A1ZF`.",
      ],
      table: {
        caption: "The parts of a GSTIN",
        head: ["Position", "Example", "Meaning"],
        rows: [
          ["1–2", "27", "State code, here Maharashtra"],
          ["3–12", "AAACT0000A", "PAN of the business"],
          [
            "13",
            "1",
            "Count of registrations on this PAN in the state: 1 to 9, then A to Z",
          ],
          [
            "14",
            "Z",
            "Z for regular taxpayers, C for marketplaces collecting tax, D for tax deductors",
          ],
          ["15", "F", "Check character, worked out from the first 14"],
        ],
      },
    },
    {
      heading: "What the PAN inside gives away",
      paragraphs: [
        "The fourth letter of the PAN, which is the sixth character of the GSTIN, shows what kind of taxpayer it is. P is an individual, C a company, F a firm or LLP, H a Hindu undivided family and T a trust.",
        "That makes for a useful sanity check. If an invoice comes from a private limited company but the letter is P, ask about it before you pay. It also matters for tax deducted at source: contractors who are individuals or HUFs have a lower rate than companies, as the [TDS calculator](/tools/tds-calculator) shows.",
      ],
    },
    {
      heading: "How the check character works",
      paragraphs: [
        "Each of the first 14 characters gets a value: digits keep their own, and A to Z run from 10 to 35. Multiply the values by 1 and 2 in turn. Divide each answer by 36 and add the quotient to the remainder. Add up all 14 results, and the check character is whatever brings the total to a multiple of 36.",
        "Change any one character and the last one no longer fits. The same goes for swapping two neighbours.",
      ],
      formula: [
        "Check value = (36 − (Sum mod 36)) mod 36",
        "0–9 stay as digits, 10–35 become A–Z",
      ],
    },
    {
      heading: "GST state code list",
      paragraphs: [
        "The first two digits show where the business is registered. That decides whether you charge CGST and SGST or IGST. Code 25 (Daman and Diu) merged into 26, and Andhra Pradesh moved from 28 to 37 when Telangana became 36, so an old code on a new invoice is a warning sign.",
      ],
      table: {
        caption: "State and union territory codes used in GSTINs",
        head: ["Code", "State or UT", "Code", "State or UT"],
        rows: stateRows(),
      },
    },
  ],
  useCases: [
    "Accounts teams cleaning a vendor master before filing returns.",
    "Sellers checking a customer's number before raising a B2B invoice.",
    "Buyers checking a new supplier's invoice for obvious fakes.",
    "Developers testing the GSTIN field on a form.",
    "Accountants finding out why a return was rejected for a wrong GSTIN.",
    "Anyone copying a number off a photo or a printed bill.",
  ],
  faq: [
    {
      question: "Does a valid format mean the GST number is real?",
      answer:
        "No. It means the number follows the rules and wasn't mistyped. A made-up number can follow the rules too. Use Search Taxpayer on the GST portal to see whether it is registered and active.",
    },
    {
      question: "Can I get the PAN from a GSTIN?",
      answer:
        "Yes. Characters 3 to 12 are the PAN of the business. A business registered in several states has several GSTINs, all with the same PAN in the middle.",
    },
    {
      question: "What happens if I put a wrong GSTIN on an invoice?",
      answer:
        "The sale shows up against the wrong business, or the return is rejected, and your customer can't claim the input tax credit. You can usually amend the invoice details in a later return, but it is far easier to get it right first.",
    },
    {
      question: "How many GST numbers can I check at once?",
      answer:
        "Up to 5,000 in one go. Paste them one to a line, or separated by commas. The table shows the first 200 and the CSV download has all of them.",
    },
    {
      question: "Why is a UIN not accepted here?",
      answer:
        "Embassies and UN bodies get a Unique Identity Number, and non-resident taxpayers get their own kind of number. Both follow a different pattern, so this tool says so instead of marking them as mistakes.",
    },
    {
      question: "Are the numbers I paste uploaded anywhere?",
      answer:
        "No. The whole check is arithmetic done in your browser. Your vendor list isn't sent or stored, and it is gone when you close the page.",
    },
  ],
});
