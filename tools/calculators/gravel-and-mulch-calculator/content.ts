import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose feet or metres and the material you are spreading.",
    "Enter the area. Beds can be rectangles, circles or triangles, and you can add several.",
    "Check the depth. It starts at a common one for the material.",
    "Pick a bag size if you buy bags, or leave it on loose for a delivery.",
    "Read the volume, the weight and the bags, and add a price to see the cost.",
  ],
  sections: [
    {
      heading: "From square feet to cubic yards",
      paragraphs: [
        "Loose material is sold by volume or by weight, while you measure an area and a depth. Multiply the area by the depth in feet and divide by 27. A path of 20 × 10 ft with 2 inches of gravel is 200 × 0.167 ÷ 27 = 1.23 cubic yards. With 10% extra for settling, order 1.36, which weighs about 1.93 tons.",
        "There is a shortcut for the shop: one cubic yard covers 324 square feet at one inch deep. Divide 324 by your depth in inches to see how far a yard goes.",
      ],
      formula: [
        "Cubic yards = Square feet × Inches deep ÷ 324",
        "Cubic metres = Square metres × Centimetres deep ÷ 100",
      ],
      table: {
        caption: "What one cubic yard covers",
        head: ["Depth", "Square feet", "Good for"],
        rows: [
          ["1 in", "324", "Sand under pavers"],
          ["2 in", "162", "Gravel path, topping up mulch"],
          ["3 in", "108", "New bed of mulch"],
          ["4 in", "81", "Topsoil for a lawn"],
          ["6 in", "54", "Raised bed, driveway base"],
        ],
      },
    },
    {
      heading: "How deep to spread it",
      paragraphs: [
        "For mulch, more isn't better. Penn State Extension advises 2 to 4 inches around trees, and less where the soil drains badly or the mulch is fine. Keep it a few inches away from the trunk, because bark that stays wet starts to rot.",
        "Decorative gravel needs about 2 inches, or twice the size of the largest stones, so that the ground doesn't show through. A gravel driveway is built in layers of 3 to 4 inches, coarse stone at the bottom and finer on top, each one compacted. Work out each layer by itself, because the materials differ.",
      ],
    },
    {
      heading: "Yards, tons and what the supplier says",
      paragraphs: [
        "A cubic yard of dry gravel weighs around 2,835 lb, or 1.42 tons. Sand comes to about 1.5 tons and topsoil to 1.2, while bark mulch is only about a quarter of a ton. Rain changes that a lot: wet gravel can weigh a fifth more, although it covers the same area.",
        "These are middle values. If your supplier sells by the ton, ask what a yard of that material weighs and type it in, because the calculator uses your number instead. Mind the load as well. A small pickup can often take a yard of mulch, but a yard of gravel is too heavy for most of them.",
      ],
    },
    {
      heading: "Bags or a delivery",
      paragraphs: [
        "Thirteen and a half bags of 2 cubic feet make one cubic yard. For one or two flower beds, bags are fine: no pile on the drive, and you can return what is left. From about two cubic yards on, a loose delivery is usually cheaper, even with the delivery fee.",
        "In the UK and Australia, stone comes in bulk bags of around 800 to 850 kg. A path of 20 square metres with 5 cm of gravel needs 1.1 cubic metres, which weighs about 1.85 tonnes. That is three bulk bags.",
      ],
    },
  ],
  useCases: [
    "Refreshing the mulch in the beds before spring.",
    "Laying a gravel path or a parking space.",
    "Ordering topsoil for a new lawn or raised beds.",
    "Buying sand to set paving stones on.",
  ],
  faq: [
    {
      question: "How many bags of mulch are in a yard?",
      answer:
        "13.5 bags of 2 cubic feet, or 9 bags of 3 cubic feet. One bag of 2 cubic feet covers 8 square feet at 3 inches deep.",
    },
    {
      question: "How much gravel do I need for a driveway?",
      answer:
        "A drive of 40 × 20 ft takes 10.9 cubic yards for one layer of 4 inches with 10% extra, or about 14.7 tons of crushed stone. Count each further layer separately.",
    },
    {
      question: "How many tons is a yard of gravel?",
      answer:
        "About 1.4 US tons when dry, and up to 1.7 when wet. In metric, a cubic metre weighs around 1.7 tonnes.",
    },
    {
      question: "Why should I order extra?",
      answer:
        "The layer settles, some of it sinks into the ground, and no bed is perfectly level. Ten percent covers that. For a base that you compact with a machine, allow 15 to 20%.",
    },
    {
      question: "Can I put gravel straight on the soil?",
      answer:
        "It works for a while, but the stones sink into soft ground and weeds come through. A sheet of woven landscape fabric underneath keeps the two apart.",
    },
  ],
});
