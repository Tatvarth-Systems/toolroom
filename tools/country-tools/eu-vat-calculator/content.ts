import { defineContent } from "@/catalog/types";

import { EU_COUNTRIES } from "../_kit/eu";
import { rateText } from "./logic";

export const content = defineContent({
  howTo: [
    "Choose the country. The standard rate is set for you.",
    "Pick a reduced rate if your product has one.",
    "Say whether to add VAT to a price, take it out, or work back from the VAT.",
    "Type the amount and copy the result.",
  ],
  sections: [
    {
      heading: "Adding VAT and taking it out",
      paragraphs: [
        "To add VAT, multiply the price by the rate. A €250 job in Germany at 19% has €47.50 of VAT, so the customer pays €297.50.",
        "Taking it out is where people slip. You can't subtract 19% from €297.50, because the 19% was worked out on the smaller price. Divide by 1.19 instead. In Finland, €100 with 25.5% inside is €79.68 plus €20.32 of VAT.",
      ],
      formula: [
        "Price with VAT = Price × (1 + Rate ÷ 100)",
        "Price without VAT = Price with VAT ÷ (1 + Rate ÷ 100)",
      ],
    },
    {
      heading: "VAT rates in the EU",
      paragraphs: [
        "EU law sets a floor of 15% for the standard rate. Above that, each country decides. Luxembourg has the lowest with 17% and Hungary the highest with 27%. The table was checked on 30 December 2026.",
        "The reduced rates cover different goods in each country, and the lists are long. Restaurant meals can have a lower rate in one place and the full one across the border. Some countries also charge 0% on a few things, such as prescription medicines in Hungary, and the table leaves that out. Check the official list before you price a product. Some islands and border regions have rates of their own that aren't shown here.",
      ],
      table: {
        caption: "Standard and reduced VAT rates by country",
        head: ["Country", "Standard", "Reduced", "Name of the tax"],
        rows: EU_COUNTRIES.map(({ name, standard, reduced, vatName }) => [
          name,
          rateText(standard),
          reduced.map(({ rate }) => rateText(rate)).join(", ") || "None",
          vatName,
        ]),
      },
    },
    {
      heading: "Whose rate do I charge?",
      paragraphs: [
        "If you sell to a business in another EU country, the invoice often has no VAT and the customer reports it at home. You need the customer's VAT number for that, so test it with the [EU VAT number validator](/tools/eu-vat-number-validator).",
        "If you sell goods or downloads to consumers in other EU countries, you charge your own rate as long as those sales stay below €10,000 a year in total. Above that, each customer pays the rate of the country where they live. You can report all of it in one place through the One Stop Shop.",
      ],
    },
  ],
  useCases: [
    "Online shops that set prices for customers in several countries.",
    "Freelancers who agreed on a price with VAT included.",
    "Travelers who want to know how much of a price is tax.",
    "Bookkeepers who check a foreign receipt.",
  ],
  faq: [
    {
      question: "Which EU country has the highest VAT?",
      answer:
        "Hungary, with a standard rate of 27%. Finland follows with 25.5%, then Croatia, Denmark and Sweden with 25%. The lowest standard rate is 17% in Luxembourg.",
    },
    {
      question: "Are Switzerland, Norway and the UK included?",
      answer:
        "No, they aren't in the EU and have their own systems. For Britain, use the UK VAT calculator on this site.",
    },
    {
      question: "How do I remove VAT from a total?",
      answer:
        "Divide the total by one plus the rate. With 20%, divide by 1.2. With 21%, divide by 1.21. Choose to remove VAT in the calculator and it shows the steps.",
    },
    {
      question: "Do I charge VAT to a client outside the EU?",
      answer:
        "For services to businesses outside the EU, usually not. Goods that you export are normally free of VAT if you can prove that they left. Ask your tax adviser how to show it on the invoice.",
    },
    {
      question: "What is a zero rate?",
      answer:
        "A sale that is taxed at 0%. The buyer pays no VAT, but the seller can still claim back the VAT on their own costs. Exempt sales look the same on the invoice, but there the seller usually can't claim it back.",
    },
  ],
});
