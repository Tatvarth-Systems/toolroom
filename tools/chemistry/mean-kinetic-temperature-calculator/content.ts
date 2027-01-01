import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your readings or open the CSV file of your data logger.",
    "Check the unit and the column with the temperature.",
    "Choose the storage condition on the label, or enter your own range.",
    "Keep 83.144 kJ as the activation energy unless the product has its own value.",
    "Read the MKT, the worst window, the peak and the time above the range.",
  ],
  sections: [
    {
      heading: "What mean kinetic temperature means",
      paragraphs: [
        "Medicines break down faster when they are warm, and the speed rises steeply. An hour at 30°C does more harm than an hour at 20°C can make good. The mean kinetic temperature, MKT, is the one steady temperature that would have caused the same breakdown as the ups and downs in your log.",
        "It always lies at or above the plain average. The more the temperature swings, the larger the gap. The formula goes back to J. D. Haynes (1971) and is used in the stability guideline ICH Q1A and in the US Pharmacopeia.",
      ],
      formula: [
        "MKT = (ΔH ÷ R) ÷ −ln[(e^(−ΔH ÷ RT₁) + … + e^(−ΔH ÷ RTₙ)) ÷ n]",
        "ΔH ÷ R = 83.144 ÷ 0.0083144 = 10,000 K",
      ],
    },
    {
      heading: "How much a warm spell counts",
      paragraphs: [
        "These examples show one warm day in a month in a store, and a few warm hours in a day in a fridge.",
      ],
      table: {
        caption: "Average and MKT",
        head: ["Log", "Average", "MKT"],
        rows: [
          ["29 days at 25°C, 1 day at 30°C", "25.17°C", "25.22°C"],
          ["29 days at 25°C, 1 day at 40°C", "25.50°C", "26.11°C"],
          ["29 days at 20°C, 1 day at 40°C", "20.67°C", "22.01°C"],
          ["20 hours at 5°C, 4 hours at 15°C", "6.67°C", "7.70°C"],
          ["20 hours at 5°C, 4 hours at 25°C", "8.33°C", "12.88°C"],
        ],
      },
    },
    {
      heading: "Limits and windows",
      paragraphs: [
        "Chapter 1079.2 of the US Pharmacopeia ties MKT to a window, because a long log can hide any spike. For refrigerated goods it is reported as 24 hours with an MKT of at most 8°C and no reading above 15°C. For controlled room temperature it is the days in your possession, or 30 days if you don't know them, with an MKT of at most 25°C. Excursions between 15 and 30°C are permitted there, and spikes up to 40°C for no longer than 24 hours. This page always uses 30 days.",
        "If your log is longer than the window, this page slides the window along and shows the worst one. We read these limits in summaries by two makers of monitoring systems, not in the chapter itself, so compare them with your own copy. Indian and European rules have their own wording.",
      ],
    },
    {
      heading: "What MKT can't tell you",
      paragraphs: [
        "MKT is about heat. It says nothing about freezing, which ruins many vaccines, insulins and other injections in minutes. It also says nothing about humidity or light. That is why the lowest reading is shown on its own, with a warning when it falls below the range.",
        "A good MKT is no excuse for a store that is often too warm, and it doesn't replace the stability data. Write down each excursion with its peak and length, and let the manufacturer or your quality unit decide. To follow a store over months, a [control chart](/tools/control-chart-maker) shows a drift early.",
      ],
    },
    {
      heading: "Files from data loggers",
      paragraphs: [
        "Loggers write serial numbers and settings above the table, use commas or semicolons, and put date and time in one or two columns. The page looks for the table itself and shows which column it read. Compare the start and end of the log with your file, above all if the date could be read as month first. The file isn't uploaded. If your logger only makes a PDF, look in its software for an export as CSV.",
      ],
    },
  ],
  useCases: [
    "Pharma warehouses and distributors who assess an excursion.",
    "Pharmacies and hospitals whose fridge had a power cut.",
    "Transport teams who check the logger of a shipment.",
    "Quality staff who test a spreadsheet for MKT.",
  ],
  faq: [
    {
      question: "How do I calculate MKT in Excel?",
      answer:
        "With readings in °C in A1:A100, enter =10000/-LN(SUMPRODUCT(EXP(-10000/(A1:A100+273.15)))/COUNT(A1:A100))-273.15. Fill the range without gaps. It uses the usual activation energy.",
    },
    {
      question: "Why is the activation energy 83.144 kJ/mol?",
      answer:
        "It is a middle value for how medicines break down, picked so that dividing by the gas constant gives a round 10,000. If stability studies give another value for your product, use that.",
    },
    {
      question: "Can I use daily highs and lows instead of a full log?",
      answer:
        "You can enter them as readings, but the result is rough. A short peak then counts like half a day. A logger that records every 15 minutes or so gives a fair picture.",
    },
    {
      question: "Is MKT accepted for vaccines?",
      answer:
        "Be careful. Many vaccines are damaged by freezing or have their own rules on time out of the fridge. Follow the maker's advice and your vaccination programme, not the MKT.",
    },
  ],
});
