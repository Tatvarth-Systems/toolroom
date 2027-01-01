import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose whether to add VAT, remove it, or work back from a VAT amount.",
    "Type the price in pounds.",
    "Pick the rate. Most things are 20%.",
    "Read the price before VAT, the VAT and the price with VAT, and copy them.",
  ],
  sections: [
    {
      heading: "Adding VAT is easy. Removing it catches people out",
      paragraphs: [
        "To add 20% VAT, multiply by 1.2. A £450 job becomes £540, of which £90 is VAT.",
        "To go back, many people take 20% off £540 and get £432. That is wrong by £18, because the 20% was worked out on £450 and not on £540. Divide by 1.2, or take away a sixth. HMRC calls that sixth the VAT fraction. It changes with the rate, so a price with 5% VAT inside needs a different one.",
      ],
      formula: [
        "Price with VAT = price × 1.2",
        "VAT inside a price = price with VAT ÷ 6",
        "At 5%, VAT inside a price = price with VAT ÷ 21",
      ],
    },
    {
      heading: "The three UK rates",
      paragraphs: [
        "Most sales carry the standard rate. Check the lower rates carefully, because small details can change the answer.",
      ],
      table: {
        caption: "UK VAT rates",
        head: ["Rate", "What it usually covers", "VAT inside a price"],
        rows: [
          ["20% standard", "Most goods and services", "One-sixth"],
          [
            "5% reduced",
            "Some things, such as gas for the home and children's car seats",
            "One twenty-first",
          ],
          ["0% zero-rated", "Most food and children's clothes", "None"],
        ],
      },
    },
    {
      heading: "Electricity at home is 0% for now",
      paragraphs: [
        "Home electricity normally carries 5%. In England, Scotland and Wales it is 0% from 1 October 2026 until July 2027, as extended in the Budget of 2026. Gas and heating oil stay at 5%. Northern Ireland was still charging 5% on electricity when we checked in December 2026.",
      ],
    },
    {
      heading: "Zero-rated isn't the same as exempt",
      paragraphs: [
        "Both add nothing to the price, which is why they get mixed up. Zero-rated sales are still taxable, at 0%. They count towards the registration limit, and you can reclaim VAT on what you buy to make them.",
        "Exempt sales, such as most insurance, carry no VAT at any rate. They don't count towards the limit, and you generally can't reclaim VAT on the costs behind them.",
      ],
    },
    {
      heading: "When you have to register",
      paragraphs: [
        "You must register once your taxable sales for the last 12 months go over £90,000. You also must if you expect to pass that in the next 30 days alone. It is a rolling 12 months and not a tax year, so check it every month if you are getting close.",
        "Until you register, you can't charge VAT or show it on an invoice. Anything you collect as VAT would be owed to HMRC anyway. When you do, decide whether customers will pay more or whether you'll take the VAT out of your present price. Try both on the [margin calculator](/tools/margin-calculator) to see what is left.",
      ],
    },
  ],
  useCases: [
    "Tradespeople quoting a price with and without VAT.",
    "Shops finding the VAT inside a till total.",
    "Buyers checking a supplier's invoice.",
    "Businesses close to £90,000 of sales and planning new prices.",
    "Bookkeepers splitting a receipt that shows only the total.",
  ],
  faq: [
    {
      question: "How do I take 20% VAT off a price?",
      answer:
        "Divide the price by 1.2. For £540, that gives £450, and the other £90 is VAT. Don't take 20% off the total, because that gives too low a figure.",
    },
    {
      question: "How do I work out the price from the VAT amount?",
      answer:
        "At 20%, multiply the VAT by 5 to get the price before VAT, or by 6 to get the price with it. Choose I know the VAT and the tool does this for any rate.",
    },
    {
      question: "Is VAT 20% across the whole UK?",
      answer:
        "Yes. England, Scotland, Wales and Northern Ireland use the same three rates, though a temporary cut can differ, as it does for home electricity. Northern Ireland has extra rules for trade in goods with the EU.",
    },
    {
      question: "Should I show prices with or without VAT?",
      answer:
        "Show the price with VAT to the public. If you sell only to businesses, you can show prices without it, as long as you say so clearly.",
    },
    {
      question: "How should I round VAT?",
      answer:
        "This tool rounds to the nearest penny. On an invoice, HMRC lets you round the total VAT down to a whole penny. Shops that charge VAT at the till have separate rules.",
    },
    {
      question: "Do I charge VAT on delivery?",
      answer:
        "Usually delivery follows the goods. If you deliver standard-rated goods for a charge, the delivery carries 20% as well.",
    },
  ],
});
