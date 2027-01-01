import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the amount and choose its unit.",
    "Choose the product, or enter your own density or API gravity.",
    "Read the same amount in all other units.",
    "For a daily figure, look at the last line for million tonnes a year.",
  ],
  sections: [
    {
      heading: "One note, three units",
      paragraphs: [
        "The refinery reports in tonnes, the news quotes barrels a day, and the depot counts kilolitres. For the note that must be ready by noon, all three have to match. Barrels and kilolitres measure space, tonnes measure weight, and only the density joins them. That is why there is no single answer for a barrel of oil.",
        "The products in the list use the average factors that India's Petroleum Planning and Analysis Cell (PPAC) prints in its monthly snapshot. These are the ones that reports in India are normally based on.",
      ],
    },
    {
      heading: "Factors by product",
      paragraphs: [
        "PPAC gives the kilolitres in a tonne. The barrels and densities below follow from them, with 158.987 litres to the barrel. Two rows in PPAC's own table don't add up: for furnace oil it prints 6.74 barrels beside 1.0424 KL, which would be 6.56, and for crude oil 7.33 beside 1.170 KL, which would be 7.36. This page uses the kilolitres.",
      ],
      table: {
        caption: "One tonne of each product",
        head: ["Product", "KL", "Barrels", "Density behind it, kg/m³"],
        rows: [
          ["Crude oil", "1.170", "7.36", "854.7"],
          ["Petrol (MS)", "1.411", "8.87", "708.7"],
          ["Diesel (HSD)", "1.210", "7.61", "826.4"],
          ["Jet fuel (ATF)", "1.288", "8.10", "776.4"],
          ["Kerosene (SKO)", "1.285", "8.08", "778.2"],
          ["LPG, liquid", "1.844", "11.60", "542.3"],
          ["Light diesel oil (LDO)", "1.172", "7.37", "853.2"],
          ["Furnace oil (FO)", "1.0424", "6.56", "959.3"],
        ],
      },
      formula: [
        "Tonnes = KL × Density at 15°C ÷ 1,000",
        "1 barrel = 42 US gallons = 158.987 litres",
      ],
    },
    {
      heading: "When an average is not good enough",
      paragraphs: [
        "Averages suit reports, not invoices. The factor for petrol stands for a density of about 709 kg/m³, while petrol sold in India today lies between 720 and 775. On 1,000 KL, a density of 745 in place of 709 means 36 tonnes more. If you know the density of the batch, enter it.",
        "For crude, the API gravity is usually known. A light crude of 40° API gives about 7.63 barrels to the tonne, one of 30° about 7.19, and a heavy one of 20° about 6.74. The world average of 7.33 belongs to about 33°.",
      ],
    },
    {
      heading: "Barrels a day and tonnes a year",
      paragraphs: [
        "A refinery of 1 million barrels a day handles close to 50 million tonnes a year. PPAC uses 49.8. The last line of the result makes this step for any product, with 365 days. For a real plant, take off the days of shutdown.",
        "All volumes are meant at 15°C. American papers use 60°F, which is 15.6°C, and the difference is too small to matter in a report. For a tank at another temperature, start with the [tank stock calculator](/tools/tank-stock-calculator).",
      ],
    },
  ],
  useCases: [
    "Planning and finance staff who bring reports to one unit.",
    "Journalists and analysts who compare countries.",
    "Traders who turn a quote per barrel into one per tonne.",
    "Students who learn why density joins volume and weight.",
  ],
  faq: [
    {
      question: "How many litres of diesel are in a tonne?",
      answer:
        "About 1,210 litres by PPAC's average. With your own density, divide 1,000,000 by it. For 835 kg/m³ that gives 1,198 litres.",
    },
    {
      question: "How do I turn a price per barrel into one per tonne?",
      answer:
        "Multiply it by the barrels in a tonne. A crude at 80 dollars a barrel, with 7.36 barrels to the tonne, costs about 589 dollars a tonne.",
    },
    {
      question: "Is a tonne the same as an MT?",
      answer:
        "Yes. MT stands for metric ton, which is 1,000 kg. The long ton in the list is 1,016 kg and still appears in some shipping papers. The American short ton is 907 kg.",
    },
    {
      question: "Why do other tables show slightly different factors?",
      answer:
        "Each uses its own average density. Product also changes with season, blending and refinery. Name your source in the report and keep to it.",
    },
    {
      question: "Is LPG converted as gas or as liquid?",
      answer:
        "As liquid under pressure, the way it lies in a tank or cylinder. As vapour at normal pressure, the same tonne would fill several hundred cubic metres.",
    },
  ],
});
