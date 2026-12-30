import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the level in % and the water capacity, or the height of the liquid and the size of the tank.",
    "Enter the density at 15°C from the delivery papers.",
    "Enter the temperature and the pressure of the tank.",
    "Add the licensed quantity and the daily use, if you know them.",
    "Read the tonnes, the room for a delivery and the days left.",
  ],
  sections: [
    {
      heading: "Will the tanker fit?",
      paragraphs: [
        "The gauge of the bullet stands at 45%, a tanker with 9 tonnes can come tomorrow, and nobody is sure that all of it will go in. LPG is ordered in tonnes, but the gauge shows volume. Between the two stand the density, which changes with every degree, and the free space that must remain.",
        "Take a tank of 20,000 litres at 45%, with gas of 540 kg/m³ at 15°C, now at 30°C. It holds 4.85 tonnes and may hold 9.19. There is room for 4.34 tonnes, so half a tanker.",
      ],
    },
    {
      heading: "Why a full tank is never full",
      paragraphs: [
        "Liquid LPG grows far more than water when it warms. A tank filled to the brim on a cool morning would have no room by noon, and the pressure would rise until the relief valve opens. So the rules limit the weight. India's pressure vessel rules of 2016 ask that an uninsulated tank must not become full of liquid even at 55°C.",
        "The Indian standard IS 6044 (Part 2) turns this into a table of filling densities: the weight of LPG as a share of the weight of water that the tank could hold. The page uses its values for tanks above ground.",
      ],
      formula: [
        "Liquid = Capacity × Level × Density at tank temperature",
        "Limit = Weight of water in the full tank × Filling density",
      ],
      table: {
        caption: "Filling density above ground, and how full that is",
        head: [
          "Density at 15°C",
          "Filling density",
          "Level at 20°C",
          "Level at 30°C",
          "Level at 55°C",
        ],
        rows: [
          ["510 kg/m³", "42%", "83.5%", "86.2%", "95.0%"],
          ["525 kg/m³", "44%", "84.9%", "87.4%", "95.6%"],
          ["540 kg/m³", "46%", "86.2%", "88.5%", "96.1%"],
          ["555 kg/m³", "48%", "87.4%", "89.6%", "96.4%"],
          ["570 kg/m³", "50%", "88.6%", "90.6%", "96.6%"],
        ],
      },
    },
    {
      heading: "The 85% rule of thumb",
      paragraphs: [
        "Drivers often stop at 85%, whatever the gas. For the usual mix at 20°C that lies a little below the limit, which is good. For gas rich in propane on a cold day, it can lie above it. The table shows why the level alone isn't enough: the limit is a weight.",
        "Your licence names a quantity too. If you enter it, the smaller of the two limits counts.",
      ],
    },
    {
      heading: "How the density is found",
      paragraphs: [
        "The page treats LPG as a mix of propane and butane, finds the shares from the density at 15°C, and lets each grow as in the reference equations for the pure gases. The result agrees with the factors of Measurement Canada to about 0.1%. The vapour is an estimate, good to about a tenth, and it is only a few per cent of the total.",
        "Read the gauge when no gas is being taken or filled. For the cost of LPG against other fuels, see the [fuel cost calculator](/tools/industrial-fuel-cost-calculator).",
      ],
    },
  ],
  useCases: [
    "Factories and hotels that order bulk LPG.",
    "LPG sales officers who plan deliveries.",
    "Stores staff who must report stock in tonnes.",
    "Auditors who check stock at the end of a month.",
  ],
  faq: [
    {
      question: "What is water capacity?",
      answer:
        "The volume of the whole tank in litres, as if filled with water. It is stamped on the name plate. An older plate may give cubic metres. Multiply those by 1,000.",
    },
    {
      question: "Does the limit differ for an underground tank?",
      answer:
        "Yes. The ground keeps it cooler, and the standard allows about 4 points more. This page stays with the lower value for tanks above ground. Follow your licence.",
    },
    {
      question: "The papers show no density. What can I use?",
      answer:
        "540 is a fair value for the usual Indian mix. Commercial propane is about 508 to 510 and butane about 580. Ask the supplier, since 10 kg/m³ move the result by about 2%.",
    },
    {
      question: "Can I use it for cylinders?",
      answer:
        "No. Cylinders are filled by weight on a scale, and each is stamped with its own limit. A level can't be read on them.",
    },
    {
      question: "What should I do if the tank is over the limit?",
      answer:
        "Take in no more, keep people and flames away, and call your supplier at once. Never release gas into the open to lower the level.",
    },
  ],
});
