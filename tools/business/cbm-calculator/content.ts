import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the units on your packing list, such as centimeters and kilograms.",
    "Type the outer size, weight and number of your cartons.",
    "Add another size if the shipment is mixed.",
    "Read the total in cubic meters and the weight that sea or air freight is charged by.",
    "Look at the tables for containers and pallets, and allow cartons on their side if the goods can take it.",
  ],
  sections: [
    {
      heading: "How to work out CBM",
      paragraphs: [
        "CBM is short for cubic meter, the space of a box that is one meter long, wide and high. Suppliers and forwarders use it for nearly every price at sea. Turn the sides into meters, multiply them, then multiply by the number of cartons.",
        "A carton of 60 × 40 × 35 cm is 0.6 × 0.4 × 0.35, or 0.084 CBM. An order of 240 cartons takes 20.16 CBM, which is about 712 cubic feet. At 15 kg each they weigh 3,600 kg.",
      ],
      formula: [
        "CBM = Length × Width × Height in cm ÷ 1,000,000 × Cartons",
        "CBM from inches = Length × Width × Height ÷ 61,024 × Cartons",
        "Cubic feet = CBM × 35.315",
      ],
    },
    {
      heading: "What the containers hold",
      paragraphs: [
        "The capacity in a brochure is the bare inside. You won't fill it, because cartons leave gaps at the wall and under the roof. Plan with about 85% for mixed cartons. The table on this page counts whole cartons in layers, which is closer to the truth when they are all the same.",
      ],
      table: {
        caption: "Typical dry containers",
        head: ["Container", "Inside, meters", "Capacity", "Payload"],
        rows: [
          ["20 ft", "5.90 × 2.35 × 2.39", "33.2 m³", "25,000 kg"],
          ["40 ft", "12.03 × 2.35 × 2.39", "67.7 m³", "27,600 kg"],
          ["40 ft high cube", "12.03 × 2.35 × 2.70", "76.4 m³", "28,560 kg"],
          ["45 ft high cube", "13.56 × 2.35 × 2.70", "86 m³", "27,860 kg"],
        ],
      },
    },
    {
      heading: "Shared container or a full one?",
      paragraphs: [
        "In a shared container, called LCL, you pay for each freight ton. That is one cubic meter or 1,000 kg, whichever gives the higher number. A small order of tiles is charged by weight and a small order of pillows by volume.",
        "A full container, FCL, has one price however much is in it. The point where it gets cheaper is often somewhere around half of a 20 ft container, but it moves with the market. Ask for both prices once you are over ten cubic meters. The 240 cartons above take 61% of the space in a 20 ft container, so it is worth asking.",
      ],
    },
    {
      heading: "Cartons on pallets",
      paragraphs: [
        "The pallet table tries the carton both ways round and also a mix of two blocks, with nothing over the edge. With goods stacked to 150 cm, 20 of the example cartons fit on a US pallet and 16 on a Euro pallet. A clever pattern can now and then fit one more.",
        "Pallets cost space in a container, since the wood and the gaps take room. Loose cartons fit better, and pallets are faster to unload. For parcels by courier, the [dimensional weight calculator](/tools/dimensional-weight-calculator) is the one to use.",
      ],
    },
  ],
  useCases: [
    "Checking the volume on a supplier's packing list before you book freight.",
    "Deciding how many units to order so that a container is full.",
    "Comparing the price of a shared container with a full one.",
    "Planning pallets for a warehouse or an Amazon delivery.",
  ],
  faq: [
    {
      question: "How many CBM are in a 20 ft container?",
      answer:
        "About 33 cubic meters on paper. With real cartons you usually get 26 to 28 in. A 40 ft container has about 67, and a high cube about 76.",
    },
    {
      question: "What is a freight ton?",
      answer:
        "The unit for sharing a container. It is the higher of cubic meters and metric tons. Forwarders also write W/M, for weight or measure, or RT for revenue ton.",
    },
    {
      question: "How is air freight charged?",
      answer:
        "By the higher of the real weight and the volume × 167 kg per cubic meter. One cubic meter of light goods is charged as 167 kg.",
    },
    {
      question: "Should I use the inner or the outer size of a carton?",
      answer:
        "The outer size, with any bulge from packing. A few millimeters on each carton add up over a whole container.",
    },
    {
      question: "Can I load a container up to its payload?",
      answer:
        "Not always. Road limits are often lower, for example in the US, where heavy containers may need a special chassis or permit. Ask your forwarder before you book heavy goods.",
    },
  ],
});
