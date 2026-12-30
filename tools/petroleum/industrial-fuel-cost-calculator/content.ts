import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the fuel in use and enter the amount for a month.",
    "Tick the fuels to compare.",
    "Replace the example prices with your own, delivered and after tax credit.",
    "Adjust heat value and efficiency if you know them.",
    "Read the saving and the price at which each fuel draws level.",
  ],
  sections: [
    {
      heading: "In the factory manager's office",
      paragraphs: [
        "The gas officer has come to win a customer who burns furnace oil. The manager asks one thing: what will it save me? A price per kg against a price per SCM says nothing. A kilogram of LPG holds more heat than one of furnace oil, and one boiler loses more up the chimney than another. Only the cost of heat that reaches the steam can be compared.",
        "This page works that out for up to six fuels, for the amount the factory really burns, and turns it around as well: up to which price does the new fuel win?",
      ],
    },
    {
      heading: "The sum",
      paragraphs: [
        "Heat is counted as net, because most boilers lose the water vapour. The starting values for LPG, furnace oil and diesel come from the 2006 tables of the UN climate panel, the IPCC. Natural gas is taken at 90% of 10,000 kcal. Diesel is changed from kilograms to litres with 0.83. Coal differs so much that 4,000 kcal is no more than a place to start: use the test report of your load.",
      ],
      formula: [
        "Useful heat = Net kcal of one unit × Efficiency",
        "Cost of heat = Price ÷ Useful heat × 1,000,000",
        "New amount = Old amount × Old useful heat ÷ New useful heat",
      ],
      table: {
        caption: "Values that the page starts with",
        head: ["Fuel", "Unit", "Net kcal per unit", "Efficiency"],
        rows: [
          ["Natural gas (PNG)", "SCM", "9,000", "88%"],
          ["LPG", "kg", "11,298", "88%"],
          ["Furnace oil", "kg", "9,650", "85%"],
          ["Diesel", "litre", "8,525", "87%"],
          ["Coal", "kg", "4,000", "72%"],
          ["Electricity", "kWh", "860", "98%"],
        ],
      },
    },
    {
      heading: "Two figures that decide",
      paragraphs: [
        "The first is efficiency. The page starts with ordinary values, not with those of your boiler. If a test exists, use it, and make sure that it was made on net heat. On that basis, a condensing boiler for gas can pass 100%, which is not a mistake.",
        "The second is the price as you really pay it. Furnace oil and LPG are under GST, and a factory that sells taxed goods can usually claim it back. Natural gas and diesel are outside GST and carry state tax, which mostly stays as a cost. So enter prices after credit, or the comparison leans to one side.",
      ],
    },
    {
      heading: "What the sum leaves out",
      paragraphs: [
        "New burners, pipes and a connection cost money once. Divide it by the monthly saving to see how many months it takes. On the other side, gas needs no storage, no heating of the oil, no pumps and less soot cleaning. A contract may also ask you to pay for a least quantity even when the plant stands still.",
        "The table shows the CO₂ that leaves your own chimney, for the same heat. In [the gas converter](/tools/natural-gas-converter) you can turn a price per MMBtu into one per SCM first.",
      ],
    },
  ],
  useCases: [
    "Gas and LPG sales officers with an industrial customer.",
    "Factory managers who weigh a change of fuel.",
    "Energy auditors who need a quick first table.",
    "Consultants who explain a parity price.",
  ],
  faq: [
    {
      question: "Are the prices current?",
      answer:
        "No. They are round examples, and no price is fetched from the internet. Fuel prices change by month, place and contract. Type in yours before you read anything into the result.",
    },
    {
      question: "What is the price where it draws level?",
      answer:
        "The price at which the other fuel costs exactly as much as the one in use, for the same useful heat. Below it, the switch saves money on fuel.",
    },
    {
      question: "My supplier gives gross calorific value. What now?",
      answer:
        "For oils, take about 94% of it to get net, for LPG about 92%, and for natural gas 90%. Better still, ask the supplier for the net value.",
    },
    {
      question: "Is the efficiency on net or gross heat?",
      answer:
        "On net. If a test report says 80% on gross for a gas boiler, it is about 89% on net. Mixing the two makes a fuel look up to 10% better or worse.",
    },
    {
      question: "Can I compare fuels for a furnace or a dryer?",
      answer:
        "Yes. Enter the efficiency of that equipment. An open furnace may use only 20 to 40% of the heat, and gas often allows better control, so ask for a trial.",
    },
  ],
});
