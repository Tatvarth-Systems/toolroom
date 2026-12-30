import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the fuel.",
    "Enter the hydrometer reading and the temperature of the fuel in the jar.",
    "Add the density at 15°C from the invoice to see the difference.",
    "Before a tanker arrives, use 15°C to a reading to see what the hydrometer should show today.",
    "For crude oil and imports, convert API gravity and specific gravity.",
  ],
  sections: [
    {
      heading: "Why fuel density is given at 15°C",
      paragraphs: [
        "Fuel swells when it warms up. The same petrol is lighter at noon than in the morning. To compare two readings, both are turned into the density they would have at 15°C. Petrol loses about 0.9 kg/m³ for each degree and diesel about 0.7.",
        "The petroleum tables do this conversion. Table 53B turns an observed density of a refined product into the density at 15°C, and table 54B gives the factor for the volume. Crude oil has its own tables, 53A and 54A. This page uses the equations behind the 1980 edition.",
      ],
      formula: [
        "Density at 15°C = Observed density ÷ Volume factor",
        "Volume factor = e^(−α × ΔT × (1 + 0.8 × α × ΔT))",
        "API gravity = 141.5 ÷ Specific gravity 60/60°F − 131.5",
      ],
    },
    {
      heading: "What a hydrometer shows at other temperatures",
      paragraphs: [
        "This is what a glass hydrometer reads for petrol with 745 and diesel with 830 kg/m³ at 15°C.",
      ],
      table: {
        caption: "Expected reading in kg/m³",
        head: ["Fuel at", "Petrol, 745 at 15°C", "Diesel, 830 at 15°C"],
        rows: [
          ["10°C", "749.4", "833.5"],
          ["20°C", "740.6", "826.5"],
          ["25°C", "736.1", "823.0"],
          ["30°C", "731.6", "819.5"],
          ["35°C", "727.1", "816.0"],
          ["40°C", "722.6", "812.5"],
          ["45°C", "718.1", "808.9"],
        ],
      },
    },
    {
      heading: "Checking petrol and diesel in India",
      paragraphs: [
        "The oil companies' guidelines for dealers ask for a density at 15°C within ±3.0 kg/m³ of the invoice when a tanker is received. The range is 720 to 775 for petrol, 810 to 845 for diesel up to B7 and 820 to 860 for B8 to B20. Dealers record the density every day in a register.",
        "A density inside the range doesn't prove that fuel is pure. Cheats mix light and heavy solvents to hit the right number. It is a quick first check, and only a lab can settle a suspicion. The limits were read in the copy of November 2022, so look at the current guidelines and circulars.",
      ],
    },
    {
      heading: "Taking a good reading",
      paragraphs: [
        "Rinse the jar with the fuel, fill it without bubbles and keep it out of wind and sun. Let the hydrometer float free, wait until the temperature is steady and read at eye level. Take the temperature in the jar at the same moment. An error of 1°C moves the result by nearly 1 kg/m³.",
        "Keep the box for the glass hydrometer ticked if you use one. The glass grows a little as well, and table 53B of 1980 includes that. Untick it for a digital density meter. Petrol vapour catches fire easily, so stay away from flames, phones and running engines. To convert litres into other units, use the [volume converter](/tools/volume-converter).",
      ],
    },
  ],
  useCases: [
    "Petrol pump staff who check a tanker against the challan.",
    "Fleet and generator owners who test a delivery of diesel.",
    "Depot and terminal labs that need a quick second opinion.",
    "Students who learn API gravity and volume correction.",
  ],
  faq: [
    {
      question: "How do I convert density to 15°C without a table?",
      answer:
        "As a rough rule, add 0.9 kg/m³ for each degree above 15 for petrol and 0.7 for diesel. The calculator uses the full equation, which is closer, above all on hot days.",
    },
    {
      question: "Does it work for petrol with ethanol?",
      answer:
        "The table was made for petrol without ethanol, which expands slightly less. Indian oil companies use table 53B for E20 as well, so for an invoice check you compare like with like.",
    },
    {
      question: "Why does my result differ by 0.1 from the table?",
      answer:
        "The official procedure of 1980 rounds the figures at every step, and this page doesn't. The tool stays in beta until we have compared it with a printed copy.",
    },
    {
      question: "What does a low density mean for mileage?",
      answer:
        "A litre with a lower density weighs less and holds a little less energy. Within the permitted range the effect is a few percent at most, less than your driving style makes.",
    },
  ],
});
