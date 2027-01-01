import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose liquid or natural gas.",
    "Pick the pipe size, and enter the wall and the length of the section.",
    "For a liquid, add the flow to see when product arrives, and the size of a batch.",
    "For gas, enter the pressure now and after venting, the temperature and the gravity.",
    "Read the volume and check the steps below.",
  ],
  sections: [
    {
      heading: "How much is in the line?",
      paragraphs: [
        "A pipeline is also a tank. An 18 inch line of 85 km holds about 13,000 KL, and none of it can be sold until something else pushes it out. Planning needs the figure for stock, operations need it for each change of product, and maintenance needs it before a section is drained.",
        "The volume is the area inside the pipe times the length. Use the wall that is really there: from 7.1 to 9.5 mm, an 18 inch pipe loses 2% of its volume.",
      ],
      formula: [
        "Volume = π ÷ 4 × (Outside diameter − 2 × Wall)² × Length",
        "Time to arrive = Volume ÷ Flow",
      ],
      table: {
        caption: "Volume inside line pipe",
        head: ["Size", "Wall", "m³ or KL per km"],
        rows: [
          ["6 inch", "6.4 mm", "19"],
          ["8 inch", "6.4 mm", "33"],
          ["10 inch", "6.4 mm", "53"],
          ["12 inch", "7.1 mm", "75"],
          ["16 inch", "7.9 mm", "120"],
          ["18 inch", "7.1 mm", "154"],
          ["20 inch", "8.7 mm", "189"],
          ["24 inch", "9.5 mm", "274"],
          ["30 inch", "11.9 mm", "428"],
          ["36 inch", "12.7 mm", "620"],
          ["48 inch", "15.9 mm", "1,107"],
        ],
      },
    },
    {
      heading: "When does the batch arrive?",
      paragraphs: [
        "Diesel follows petrol through the same line. Enter the flow, and the page shows when the front reaches the other end, how many kilometres the batch covers and when its tail arrives. Terminals use this to have the right tank ready.",
        "The two products mix where they meet. That zone grows with the distance, and more so when the flow is slow or stops. The page doesn't estimate it, so watch the density at the station before the terminal.",
      ],
    },
    {
      heading: "Gas in a section before it is vented",
      paragraphs: [
        "A valve has to be changed, and the section between two stations must be emptied. How much gas goes up? At 60 bar, 1 km of 24 inch pipe holds about 18,000 standard m³, or 13 tonnes. The number belongs in the permit, in the loss account and in the emission report.",
        "Gas is counted at 15 °C and 1.01325 bar. At pipeline pressure it takes less room than the simple gas law says, and factor Z corrects this. The page works it out from the gravity, which is precise to about 2% for clean, sweet gas up to 80 bar at normal ground temperatures, and to about 3% in colder gas or at higher pressure. For gas with much CO2 or for custody figures, use your gas analysis and the method in your contract.",
      ],
      table: {
        caption: "Gas in 1 km of pipe at 25 °C, gravity 0.6",
        head: [
          "Pressure",
          "12 inch, 7.1 mm",
          "24 inch, 9.5 mm",
          "36 inch, 12.7 mm",
        ],
        rows: [
          ["20 bar", "1,580 SCM", "5,756 SCM", "13,013 SCM"],
          ["40 bar", "3,224 SCM", "11,747 SCM", "26,556 SCM"],
          ["60 bar", "5,012 SCM", "18,265 SCM", "41,291 SCM"],
          ["80 bar", "6,939 SCM", "25,285 SCM", "57,160 SCM"],
        ],
      },
    },
    {
      heading: "Letting out less",
      paragraphs: [
        "Pressure is money here. If customers can draw the section down from 60 to 20 bar before it is isolated, about two thirds of the gas is used and not lost. Enter 20 as the first pressure to see what is left. For a pig that travels with the product, use the [pig tracking calculator](/tools/pig-tracking-calculator).",
      ],
    },
  ],
  useCases: [
    "Operations staff who plan changes of product.",
    "Maintenance teams that apply for a permit to vent a section.",
    "Accounts and planning staff who need the stock in the line.",
    "Students and trainees who learn line fill and line pack.",
  ],
  faq: [
    {
      question: "How do I calculate line fill in barrels?",
      answer:
        "Choose US units and enter the size in inches and the length in miles. As a rule of thumb, barrels per mile are about 5.13 times the inside diameter in inches, squared.",
    },
    {
      question: "Is the volume corrected to 15 °C?",
      answer:
        "For liquids, no. It is the volume in the pipe at the temperature there. To turn it into standard volume, use the density at 15 °C and a volume correction factor.",
    },
    {
      question: "Which pressure do I take when both ends differ?",
      answer:
        "The average of both ends is close enough for one section between valves. For a long line with a large drop, split it into parts and add them up.",
    },
    {
      question: "What is line pack?",
      answer:
        "It is the gas stored in a pipeline above what is needed to keep it flowing. Enter the high and the low pressure of a day, and the difference is what the line can give or take.",
    },
    {
      question: "Does it work for LPG or crude oil?",
      answer:
        "The volume does, for any liquid. The timing holds as long as the line is full. The gas side is for natural gas only and not for LPG vapour or hydrogen.",
    },
  ],
});
