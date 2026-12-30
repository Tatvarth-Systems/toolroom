import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the country the goods go to. This decides what duty and tax are worked out on.",
    "Enter each product with its quantity, price and duty rate.",
    "Add freight, insurance and the costs after arrival, such as a broker and local delivery.",
    "If your supplier charges in another currency, type the exchange rate.",
    "Read the cost of one piece, and the money you need before you can sell anything.",
  ],
  sections: [
    {
      heading: "The price on the quote isn't your cost",
      paragraphs: [
        "A supplier offers you a lamp for $8. By the time it stands in your warehouse, you have also paid for the ship, insurance, duty, a broker and a truck. All of that together is the landed cost. Set your selling price from the $8 and you can lose money on each lamp without noticing.",
        "Say you order 500 lamps for a shop in the US. Freight is $600, insurance $40, duty 6%, and the broker and truck are $250. The goods cost $4,000 but the whole order comes to $5,169.58. Each lamp costs you $10.34, which is 29.2% more than the quote.",
      ],
      formula: [
        "Landed cost = Goods + Freight + Insurance + Duty + Fees + Tax you can't claim back",
        "Cost of one piece = Landed cost ÷ Pieces",
      ],
    },
    {
      heading: "Duty isn't worked out the same way everywhere",
      paragraphs: [
        "Some countries put duty on the goods alone. Others add freight and insurance first, so you pay duty on the shipping as well. This tool uses the rule of the country you pick. In the UK and the EU, VAT also covers clearance, port and delivery costs up to the first address there.",
      ],
      table: {
        caption: "What duty and tax are charged on",
        head: ["Goods go to", "Duty is on", "Tax at the border is on"],
        rows: [
          ["United States", "Goods", "No VAT"],
          [
            "United Kingdom",
            "Goods, freight, insurance",
            "All of that, duty and local costs, 20%",
          ],
          [
            "European Union",
            "Goods, freight, insurance",
            "All of that, duty and local costs, rate by country",
          ],
          ["Canada", "Goods", "Goods and duty, 5% GST"],
          ["Australia", "Goods", "Goods, freight, insurance, duty, 10% GST"],
        ],
      },
    },
    {
      heading: "Finding the duty rate",
      paragraphs: [
        "The rate depends on the HS code of the product and on where it was made. Look it up on the official tariff pages: the Harmonized Tariff Schedule in the US, the Trade Tariff on GOV.UK, Access2Markets for the EU, the Customs Tariff in Canada and the Working Tariff in Australia. Ask your supplier for the code, then check it yourself, because the importer is responsible for it.",
        "US rates need extra care. On top of the normal rate there can be further tariffs by country and product, and they have changed often. Add them up and type the sum. Your broker can confirm the rate for the day the goods arrive.",
      ],
    },
    {
      heading: "Small parcels are no longer free",
      paragraphs: [
        "The US has suspended its $800 exemption, so small orders now need a customs entry as well. In the EU, goods in parcels worth up to €150 have paid a flat duty of €3 for each kind of item since 1 July 2026. In the UK, non-excise goods worth £135 or less are still free of duty, but VAT applies.",
        "This page is for normal imports by a business. It doesn't work out those small-parcel rules.",
      ],
    },
    {
      heading: "Tax you get back is still money you need",
      paragraphs: [
        "A business that is registered for VAT or GST can usually claim the import tax back, so it isn't part of the cost. You still pay it first. The same 500 lamps sent to the UK at £8 each have £1,033.68 of import VAT. They cost £5,168.40 in the end, but you need £6,202.08 at first. If you can't claim, untick the box and the tax goes into the cost.",
        "Once you know the cost, use the [margin calculator](/tools/margin-calculator) to set a price. If you need a volume for a freight quote, start with the [CBM calculator](/tools/cbm-calculator).",
      ],
    },
  ],
  useCases: [
    "Online sellers comparing a supplier abroad with one at home.",
    "Checking if a larger order lowers the cost of each piece.",
    "Working out how much cash an import ties up before the first sale.",
    "Seeing what a new tariff does to your margin.",
  ],
  faq: [
    {
      question: "What are the US customs fees in the result?",
      answer:
        "The merchandise processing fee is 0.3464% of the goods, at least $34.58 and at most $670.86 for a formal entry until 30 September 2027. Goods that come by sea also pay a harbor maintenance fee of 0.125%.",
    },
    {
      question: "Who pays the duty, the buyer or the seller?",
      answer:
        "The importer, unless you agreed on something else. With the term DDP the seller pays duty and tax and has usually put them in the price. With DAP, FOB or EXW they fall on the buyer.",
    },
    {
      question: "How is freight shared between several products?",
      answer:
        "By their value, which is the usual way. If one product is cheap but very bulky, its real share is higher. Work it out on its own in that case.",
    },
    {
      question: "What if my price already includes freight?",
      answer:
        "Leave freight and insurance at zero. For the UK and EU the duty is then right. For the US, Canada and Australia, ask your supplier to show freight on its own line, because duty isn't due on that part.",
    },
    {
      question: "Can I use it for a country that isn't listed?",
      answer:
        "Yes. Choose Another country, set what duty is worked out on, and type the tax rate. The customs office of that country has both.",
    },
    {
      question: "Is the result exact?",
      answer:
        "The sums are, but the bill depends on the final HS code, the customs exchange rate and extra tariffs. Use it to plan, and have a broker confirm a large order.",
    },
  ],
});
