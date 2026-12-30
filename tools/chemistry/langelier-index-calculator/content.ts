import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the pH and the temperature at the place you care about, such as the heater.",
    "Enter calcium, and choose whether the report gives it as Ca or as CaCO₃.",
    "Enter total alkalinity as CaCO₃ and the total dissolved solids.",
    "Read the Langelier and Ryznar index and what they say about scale.",
    "Look at the table to see what happens when the water is heated.",
  ],
  sections: [
    {
      heading: "What the Langelier index tells you",
      paragraphs: [
        "Every water has one pH at which chalk neither settles nor dissolves. It is called the saturation pH, or pHs. The Langelier index is simply your pH minus that one. Above zero, the water holds more calcium carbonate than it can keep, so it tends to leave scale. Below zero, it can take up more and slowly eats into old scale and cement.",
        "Waterworks usually aim for −0.5 to +0.5. The index shows a direction, not a speed. It can't tell how many millimetres of scale you will find next year.",
      ],
      formula: [
        "LSI = pH − pHs",
        "pHs = (9.3 + A + B) − (C + D)",
        "A = (log₁₀ TDS − 1) ÷ 10",
        "B = −13.12 × log₁₀ (°C + 273) + 34.55",
        "C = log₁₀ (Calcium as CaCO₃) − 0.4",
        "D = log₁₀ (Alkalinity as CaCO₃)",
      ],
    },
    {
      heading: "How to read LSI and RSI",
      paragraphs: [
        "John Ryznar rearranged the same figures in 1944, after comparing them with real pipes. His index is 2 × pHs − pH and runs the other way: small numbers mean scale. Books don't agree on the exact borders of the Ryznar index. Some start heavy scale at 5.5, others at 6. The table uses the common middle way.",
      ],
      table: {
        caption: "Meaning of both indexes",
        head: ["Water", "Langelier (LSI)", "Ryznar (RSI)"],
        rows: [
          ["Tends to form scale", "Above +0.5", "Below 6"],
          ["Close to balance", "−0.5 to +0.5", "6 to 7"],
          ["Tends to dissolve scale", "Below −0.5", "Above 7"],
        ],
      },
    },
    {
      heading: "Why heaters scale first",
      paragraphs: [
        "Calcium carbonate dissolves less in hot water than in cold. The water in our example has an LSI of +0.12 at 25°C, which is balanced. At 60°C the same water reaches +0.75. That is why geysers, boilers and heat exchangers fill with scale while the cold pipe next to them stays clean. Always enter the temperature of the hottest spot.",
      ],
    },
    {
      heading: "What the index can't do",
      paragraphs: [
        "This is the shortened formula that fits ordinary fresh water. For sea water, brine, strongly treated cooling water or water with a pH far from neutral, use a program that works with every dissolved species. Scale inhibitors also hold back scale that the index predicts.",
        "A negative index doesn't prove that a pipe corrodes. Oxygen, chloride, flow and the metal itself matter as well. If you worry about lead or copper, test the water at the tap and compare it in the [drinking water checker](/tools/drinking-water-standards-checker).",
        "Not sure about your calcium figure? Work it out first in the [water hardness calculator](/tools/water-hardness-calculator).",
      ],
    },
  ],
  useCases: [
    "Plant staff who set the blowdown or pH of a cooling tower.",
    "RO operators who want to know if the product water will attack pipes.",
    "Water labs that add a scaling index to a report.",
    "Building managers looking for the reason why geysers fail so often.",
  ],
  faq: [
    {
      question: "What is a good Langelier index?",
      answer:
        "Between −0.5 and +0.5 is the range that waterworks usually aim for. Slightly above zero is often preferred, because a thin film of chalk protects metal pipes.",
    },
    {
      question: "I only have conductivity. How do I get TDS?",
      answer:
        "Multiply the conductivity in µS/cm by about 0.6 for ordinary drinking water. TDS has little effect on the index, so a rough figure is good enough here.",
    },
    {
      question: "How can I raise a negative index?",
      answer:
        "Raise pH, alkalinity or calcium. Waterworks do it with lime, soda ash or a bed of limestone chips. Change one thing at a time and measure again, because pH and alkalinity move together.",
    },
    {
      question: "Why do LSI and RSI disagree for my water?",
      answer:
        "They weigh pH differently, so near the border one can say balanced while the other says corrosive or scaling. That is normal. Go by what you see in the system, and by a test piece of metal if it matters.",
    },
  ],
});
