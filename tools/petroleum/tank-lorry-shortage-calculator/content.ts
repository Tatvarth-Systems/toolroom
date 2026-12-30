import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the density at 15°C from the invoice.",
    "Enter the litres and the temperature at loading.",
    "Add the litres by dip and the temperature of the product on arrival.",
    "Add a price or the shortage your contract allows, if you like.",
    "Read what cooling explains and what is left.",
  ],
  sections: [
    {
      heading: "Forty litres short, says the dealer",
      paragraphs: [
        "The lorry left the depot at noon and reached the outlet after dark. The dealer dips the compartments, finds less than the invoice says, and calls the sales officer. The driver says that it is only the temperature. Often the driver is partly right, and this page shows how far.",
        "Take 12,000 litres of petrol, loaded at 38°C and received at 32°C. Cooling alone takes about 90 litres. If the dip says 11,880 litres, then 120 are missing by dip, but only about 30 are really gone.",
      ],
    },
    {
      heading: "Why fuel shrinks",
      paragraphs: [
        "Petrol and diesel grow when warm and shrink when cool, far more than the steel of the lorry. The weight stays the same, only the space changes. For petrol, a load of 12,000 litres changes by about 15 litres for each degree, and for diesel by about 11.",
      ],
      formula: [
        "Should arrive = Loaded × Factor at loading ÷ Factor on arrival",
        "Really missing = Should arrive − Received",
      ],
      table: {
        caption: "Litres by which 12,000 litres shrink, loaded at 38°C",
        head: ["Cooler by", "Petrol, 745 kg/m³", "Diesel, 830 kg/m³"],
        rows: [
          ["1°C", "15", "11"],
          ["2°C", "30", "21"],
          ["4°C", "60", "43"],
          ["6°C", "90", "64"],
          ["8°C", "120", "85"],
          ["10°C", "150", "106"],
        ],
      },
    },
    {
      heading: "Dip it properly first",
      paragraphs: [
        "A wrong dip looks just like a loss. The oil companies' dealer guidelines ask for level ground, ten minutes for the product to settle, and the lorry's own certified dip rod with its calibration certificate. If the lorry was calibrated with full lines, open the master valves first, so that the product fills them.",
        "Dip every compartment, check for water with finding paste, and compare the density with the invoice. More than 3 kg/m³ apart at 15°C is a matter of quality and goes to the supply location before anything is unloaded. Seals and locks come first of all.",
      ],
    },
    {
      heading: "What to do with the result",
      paragraphs: [
        "The guidelines treat a short dip as something to settle on the spot: before unloading, the level is made up, and the quantity is written on all copies of the invoice. They name no number of litres that may be missing and no correction for temperature. So this page gives you an explanation to discuss, not a right to refuse or accept.",
        "If your transport contract names a limit, enter it in the last field. A small loss that returns on the same route or with the same lorry says more than one bad evening. Over a month, the [stock variation calculator](/tools/petrol-pump-stock-variation-calculator) shows whether the losses add up.",
      ],
    },
  ],
  useCases: [
    "Dealers who find a load short and want to know if it is real.",
    "Sales officers who answer such a call.",
    "Transporters who defend a driver with figures.",
    "Bulk diesel customers who check a delivery to their own tank.",
  ],
  faq: [
    {
      question: "Which temperature do I measure on arrival?",
      answer:
        "That of the product in the lorry, taken from a sample or with a thermometer lowered into the compartment. The air may be ten degrees cooler while the load is still warm.",
    },
    {
      question: "The invoice shows no loading temperature. What now?",
      answer:
        "Ask the supply location. A depot records it with the density. Without it, no one can split the shortage. A guess of 2°C moves the result by about 30 litres for 12,000 litres of petrol.",
    },
    {
      question: "Can a load arrive with more litres than invoiced?",
      answer:
        "Yes. If the product warms on the way, it grows. The page then shows the growth, and a dip that merely equals the invoice can hide a loss.",
    },
    {
      question: "Does evaporation explain part of it?",
      answer:
        "A little, with petrol, each time a manhole is opened. In a closed and sealed lorry it is small. The page doesn't take it off, so it remains in the missing part.",
    },
    {
      question: "How exact is the result?",
      answer:
        "The temperature part is good to a few litres. The dip is the weak spot, since a millimetre in a wide compartment can be several litres. Treat a rest of a few litres as zero.",
    },
  ],
});
