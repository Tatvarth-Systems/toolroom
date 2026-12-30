import { defineContent } from "@/catalog/types";

import { VAT_FORMATS, vatCountry } from "./logic";

export const content = defineContent({
  howTo: [
    "Paste the VAT number with its two letters, such as DE or FR.",
    "If the letters are missing, choose the country first.",
    "Read the result. It names the problem and suggests a fix when there is an obvious one.",
    "For a whole customer list, paste one number on each line and save the result as CSV.",
  ],
  sections: [
    {
      heading: "Why check a VAT number?",
      paragraphs: [
        "When you sell to a business in another EU country, you can often leave the VAT off. For that, the customer's VAT number has to be right. If a digit is wrong, the tax office may ask you for the VAT that you didn't charge.",
        "Most wrong numbers are typing errors. Nearly every EU country builds check digits into its numbers, so a slip can be found without asking a database. That is what this page does, for one number or for thousands.",
      ],
    },
    {
      heading: "Correct isn't the same as registered",
      paragraphs: [
        "A number can have the right format and still not exist, or belong to a company that closed last year. To see if it is registered today, look it up in VIES, the free search of the European Commission. Keep a copy of the answer with your invoice.",
        "A sensible order for a long list: clean it here first, then look up only the numbers that pass. VIES asks the systems of each country and is sometimes down, so it helps to send it fewer wrong numbers.",
      ],
    },
    {
      heading: "VAT number format by country",
      paragraphs: [
        "Greece uses EL and not GR. Northern Ireland uses XI, but only for trade in goods. Numbers from the rest of the UK start with GB and aren't part of the EU system any more.",
      ],
      table: {
        caption: "What stands after the two letters, with an example",
        head: ["Country", "Letters", "Format", "Example"],
        rows: Object.entries(VAT_FORMATS)
          .map(([prefix, { text, example }]) => [
            vatCountry(prefix),
            prefix,
            text,
            example,
          ])
          .toSorted(([a], [b]) => a.localeCompare(b)),
      },
    },
    {
      heading: "Slips that happen all the time",
      paragraphs: [
        "Belgian numbers got a tenth digit, so older ones need a 0 in front. Austrian numbers have a U after AT that people leave out. In Sweden, the company number is only ten digits long and the VAT number adds 01. The tool spots these and offers the corrected number.",
        "A national tax number isn't a VAT number. In Germany, the Steuernummer has slashes in it and is for the local tax office, while the VAT ID starts with DE and has nine digits.",
      ],
    },
  ],
  useCases: [
    "Online shops that check business customers at the checkout or afterwards.",
    "Accountants who clean a customer list before the quarterly EU sales report.",
    "Freelancers with a first client in another EU country.",
    "Developers who need the format rules or a list of test cases.",
  ],
  faq: [
    {
      question: "Does this check whether the company exists?",
      answer:
        "No. It checks the format and the check digits on your device. Only VIES or the tax office of the country can say if a number is registered, and to whom.",
    },
    {
      question: "Why does the tool say there are no check digits?",
      answer:
        "Some kinds of number have none that are public, for example certain French numbers. Then only the length and the pattern can be tested, so look those up in VIES.",
    },
    {
      question: "Is my customer list sent anywhere?",
      answer:
        "No. The list stays in your browser and isn't stored. When you close the page, it is gone.",
    },
    {
      question: "Can I check UK VAT numbers?",
      answer:
        "Not the ones that start with GB, because the UK left the EU system in 2021. GOV.UK has a free search for them. Numbers from Northern Ireland that start with XI work here.",
    },
    {
      question: "How many numbers can I check at once?",
      answer:
        "Up to 5,000. Paste them one on each line, or copy the column straight from your spreadsheet.",
    },
  ],
});
