import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the density at 15°C, or a hydrometer reading with its temperature.",
    "Enter the volume that the calibration chart gives for your dip, or the two chart lines around it.",
    "Add the water, the tank temperature and, if there is one, the weight of the floating roof.",
    "For a receipt or a delivery, choose Before and after and fill in the second dip.",
    "Read KL at 15°C and tonnes, and open the working to check each step.",
  ],
  sections: [
    {
      heading: "When the system's figure needs a second look",
      paragraphs: [
        "The terminal system says one thing, the surveyor's sheet another, and the pipeline transfer is over. Someone has to do the sum by hand, with the dip tape reading and the calibration chart on the desk. This page does that sum in the order in which it is written on a gauge ticket, and shows every step.",
        "Take a dip whose chart volume is 1,254.360 KL, with 2.150 KL of water below it. The product is at 31.5°C and its density is 832.4 kg/m³ at 15°C. That leaves 1,252.210 KL of product, which is 1,234.408 KL at 15°C and 1,026.163 tonnes in air.",
      ],
    },
    {
      heading: "The sum, step by step",
      paragraphs: [
        "The chart gives the volume for the height of the liquid. Free water at the bottom comes off first. A floating roof pushes product aside, so its share comes off too, unless the chart already allows for it. Look at the notes on the first page of the chart: many state the roof weight and the density they assumed.",
        "The rest is brought to 15°C with a factor that depends on density and temperature. Multiplied by the density, it gives the mass. Trade papers mostly want the weight in air, which is a little smaller, because air carries part of the load. Table 56 takes 1.1 kg/m³ off the density for that.",
      ],
      formula: [
        "Product = Chart volume − Water − Roof weight ÷ Density in the tank",
        "KL at 15°C = Product × Factor (table 54)",
        "Tonnes in vacuum = KL at 15°C × Density at 15°C ÷ 1,000",
        "Tonnes in air = KL at 15°C × (Density at 15°C − 1.1) ÷ 1,000",
      ],
      table: {
        caption: "Factor to 15°C for two common densities",
        head: ["Tank temperature", "Petrol, 745 kg/m³", "Diesel, 830 kg/m³"],
        rows: [
          ["20°C", "0.99392", "0.99568"],
          ["25°C", "0.98783", "0.99135"],
          ["30°C", "0.98171", "0.98701"],
          ["35°C", "0.97557", "0.98265"],
          ["40°C", "0.96941", "0.97829"],
          ["45°C", "0.96324", "0.97392"],
        ],
      },
    },
    {
      heading: "Where the errors come from",
      paragraphs: [
        "In a tank 20 m wide, 1 mm of dip is about 314 litres. So a dip taken twice is worth more than any extra decimal in the density. Let the product settle after a receipt, take the dip at the marked gauge point, and repeat it until two readings agree.",
        "Temperature comes next. For diesel, 1°C is worth about 0.09% of the volume, and for petrol about 0.12%. A tall tank can be warmer at the top than at the bottom, so take the average of several levels. After heavy rain or a ship's receipt, check the water again.",
      ],
    },
    {
      heading: "Receipts, deliveries and bunkers",
      paragraphs: [
        "With Before and after, the page shows both dips side by side and the difference. The same works for a ship's bunker tank, if you read the volume from the tank's own tables with trim and list already taken into account.",
        "The factors follow the equations of 1980 behind tables 54A and 54B. Contracts may name the 2004 edition, whose results differ very slightly. Pressure on the tank shell and its temperature are left out here. For custody transfer, use the certified chart and the tables your contract names. To correct only a density, use the [fuel density calculator](/tools/fuel-density-calculator).",
      ],
    },
  ],
  useCases: [
    "Depot and terminal officers who check a gauge ticket by hand.",
    "Surveyors who settle a receipt from a ship or a pipeline.",
    "Ship's staff who measure bunkers before and after a delivery.",
    "Auditors who verify stock on a given day.",
  ],
  faq: [
    {
      question: "Do I enter the dip or the volume?",
      answer:
        "Enter the volume if you have read it from the chart. If your dip lies between two lines of the chart, choose the second option and enter both lines. The page then works out the volume between them.",
    },
    {
      question: "What do TOV, GOV and GSV mean?",
      answer:
        "Total observed volume includes the water. Gross observed volume is the product alone, at tank temperature. Gross standard volume is the same product at 15°C. The page shows the last two.",
    },
    {
      question: "Vacuum or air, which tonnes do I use?",
      answer:
        "Bills and shipping papers mostly use the weight in air, as a weighbridge shows it. Mass balances in a refinery often use vacuum. The difference is about 0.13% for diesel. Your contract decides.",
    },
    {
      question: "Can I use it for LPG?",
      answer:
        "No. LPG is far lighter than these tables allow, and the vapour above the liquid counts too. It needs its own tables.",
    },
    {
      question: "Is my stock figure stored?",
      answer:
        "No. The sum runs in your browser and nothing is sent or saved. The page doesn't ask for a tank number, a depot or a company.",
    },
  ],
});
