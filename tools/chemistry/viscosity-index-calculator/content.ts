import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the kinematic viscosity at 40°C and at 100°C in mm²/s, which is the same as cSt.",
    "Or enter the flow times and the constants of your viscometer tubes.",
    "Read the index, rounded to a whole number as the method asks.",
    "Check L, H and the steps below the result for your report.",
  ],
  sections: [
    {
      heading: "What the viscosity index says",
      paragraphs: [
        "Every oil gets thinner when it gets hot. The viscosity index shows how much. An oil with a high index changes less between a cold start and full load. The scale compares your oil with two reference oils that match it at 100°C: one was set to 0 and the other to 100.",
        "The index says nothing about how thick an oil is. A thin spindle oil and a heavy gear oil can both have 95. So choose the viscosity grade first, and then the index.",
      ],
      formula: [
        "Up to 100: VI = 100 × (L − U) ÷ (L − H)",
        "Above 100: VI = (10^N − 1) ÷ 0.00715 + 100, with N = (log H − log U) ÷ log Y",
        "Viscosity (mm²/s) = Tube constant × Flow time (s)",
      ],
    },
    {
      heading: "Examples from thin to thick",
      paragraphs: [
        "U is the viscosity at 40°C and Y the one at 100°C. Look at the two oils with 46 mm²/s at 40°C: a little more at 100°C lifts the index by 44 points.",
      ],
      table: {
        caption: "Viscosity index of some oils",
        head: ["At 40°C", "At 100°C", "Procedure", "Index"],
        rows: [
          ["32", "5.4", "B", "102"],
          ["46", "6.8", "B", "102"],
          ["46", "8.0", "B", "146"],
          ["68", "8.7", "A", "99"],
          ["100", "11.1", "A", "96"],
          ["100", "14.1", "B", "144"],
          ["220", "19.0", "A", "97"],
        ],
      },
    },
    {
      heading: "Which method it follows",
      paragraphs: [
        "ISO 2909, IS 1448 Part 56 and ASTM D2270 use the same table for L and H from 2 to 70 mm²/s, and equations for thicker oils. The calculator holds the full table and reads between its lines. It then chooses procedure A for an index up to 100 and procedure B above that. Its answers match both worked examples of ISO 2909.",
        "The method is not for oils below 2 mm²/s at 100°C. If your lab works under accreditation, compare with your own licensed copy of the standard.",
      ],
    },
    {
      heading: "From flow time to viscosity",
      paragraphs: [
        "A glass tube viscometer measures how long the oil needs to run between two marks. The time multiplied by the constant of the tube gives the viscosity. Pick a tube in which the oil needs more than 200 seconds, and hold the bath steady to a few hundredths of a degree.",
        "Small errors matter most at 100°C. For the first oil with 46 mm²/s above, an error of 1% there moves the index by almost 3 points. To get mPa·s or cP, multiply by the density at the same temperature. For fuels, the [fuel density calculator](/tools/fuel-density-calculator) shows how it changes with heat.",
      ],
    },
  ],
  useCases: [
    "Lubricant blenders who check a batch with a polymer additive.",
    "Used oil labs that see whether the additive has been sheared down.",
    "Buyers who compare two hydraulic oils of the same grade.",
    "Students who write up a viscometer experiment.",
  ],
  faq: [
    {
      question: "What is a good viscosity index?",
      answer:
        "API sorts base oils by it: Groups I and II have 80 to 119, and Group III has 120 or more. Multigrade engine oils often lie above 140. What you need depends on the range of temperatures.",
    },
    {
      question: "Can I use viscosities in cP?",
      answer:
        "Not directly. The index needs kinematic viscosity in cSt or mm²/s. Divide cP by the density in g/mL at the same temperature to get it.",
    },
    {
      question: "Why can the index be above 100?",
      answer:
        "The 100 stood for one of the best oils known when the scale was made. Synthetic oils and polymer additives do much better today, and a second formula covers them.",
    },
    {
      question: "I only have values at other temperatures. What now?",
      answer:
        "You can estimate the viscosity at 40 and 100°C from two others, but the standard allows such an index only for information, not for a specification. Measure at 40 and 100°C if it counts.",
    },
  ],
});
