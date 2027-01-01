import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose feet or metres, then the shape: a slab, a round column, a post hole or steps.",
    "Enter the sizes and how many of them you are pouring. Add a part for each different shape.",
    "Say how you buy it: bags of dry mix, a ready-mixed load, or cement, sand and stone to mix yourself.",
    "Keep about 10% extra for spills and uneven ground.",
    "Read the bags or cubic yards to order, with the cost if you typed a price.",
  ],
  sections: [
    {
      heading: "How much concrete a slab takes",
      paragraphs: [
        "Multiply length, width and thickness, all in the same unit. A 10 × 10 ft slab that is 4 inches thick is 10 × 10 × 0.333 = 33.3 cubic feet. Divide by 27 and you get 1.23 cubic yards. With 10% extra that is 1.36 cubic yards, or 62 bags of 80 lb.",
        "In metric it is easier. A slab of 3 × 3 m, 10 cm thick, is 0.9 cubic metres. With 10% extra you need 0.99 cubic metres, which is 109 bags of 20 kg.",
      ],
      formula: [
        "Slab = Length × Width × Thickness",
        "Round column = 3.1416 × (Diameter ÷ 2)² × Height",
        "Cubic yards = Cubic feet ÷ 27",
      ],
      table: {
        caption: "Concrete for common slabs, with 10% extra",
        head: ["Slab", "Cubic yards", "80 lb bags", "60 lb bags"],
        rows: [
          ["10 × 10 ft, 4 in", "1.36", "62", "82"],
          ["10 × 10 ft, 6 in", "2.04", "92", "123"],
          ["12 × 12 ft, 4 in", "1.96", "88", "118"],
          ["20 × 20 ft, 4 in", "5.43", "245", "326"],
          ["24 × 24 ft, 4 in", "7.82", "352", "470"],
        ],
      },
    },
    {
      heading: "What one bag makes",
      paragraphs: [
        "The bag tells you its weight, but what counts is the space it fills once mixed. Quikrete states 0.6 cubic feet for its 80 lb bag of concrete mix, so a cubic yard takes 45 bags. For the 60 lb bag it is 0.45 cubic feet and 60 bags.",
        "Cement Australia counts 110 bags of 20 kg for a cubic metre. A 25 kg bag makes about 12 litres, so allow 84. Fast-setting post mix and high-strength mixes can differ, so compare the yield on your bag.",
      ],
    },
    {
      heading: "Bags or a truck",
      paragraphs: [
        "Every 80 lb bag has to be lifted, mixed and poured before the first ones set. Up to about half a cubic yard, or 23 bags, one person with a mixer can manage. From one cubic yard on, ask for a ready-mixed price. Many suppliers add a fee for a small load, so compare the full cost and not only the price per yard.",
        "Order a little more than the sum says. If the truck runs dry before the slab is full, the next load joins concrete that has already started to set, and that line is where it cracks.",
      ],
    },
    {
      heading: "Fence posts, footings and steps",
      paragraphs: [
        "For a fence, choose Post hole. A hole 10 inches wide and 30 inches deep around a 4×4 post, which measures 3.5 inches, takes 1.15 cubic feet. With 10% extra, that is four bags of 50 lb, or three of 80 lb. A long footing is a slab too: enter its length, its width and its depth as the thickness.",
        "Steps are counted as solid concrete. Builders often fill the middle with rubble or compacted stone, which can save a good part of it. How thick a slab must be, how deep a footing goes and whether it needs steel depends on the load, the soil and the frost where you live. Check the local building rules before you dig.",
      ],
    },
    {
      heading: "Mixing cement, sand and stone",
      paragraphs: [
        "The mix 1 : 1.5 : 3 means one bucket of cement, one and a half of sand and three of stone. One cubic metre of it takes about 403 kg of cement, or 9 bags of 50 kg, with 0.42 cubic metres of sand and 0.84 of stone. In India this is the usual site mix for M20.",
        "The dry materials add up to 1.54 times the finished concrete, because sand and cement settle into the gaps between the stones. Use as little water as you can work with. A soup is easy to pour and never gets strong.",
      ],
    },
  ],
  useCases: [
    "Pouring a base for a shed, a hot tub or an air conditioner.",
    "Setting posts for a fence, a deck or a carport.",
    "Checking the quantity in a contractor's quote for a driveway.",
    "Buying cement, sand and stone for a small job on site.",
  ],
  faq: [
    {
      question: "How many 80 lb bags of concrete are in a yard?",
      answer:
        "45, because one bag makes about 0.6 cubic feet and a cubic yard has 27. With 60 lb bags you need 60, and with 40 lb bags 90.",
    },
    {
      question: "How many bags do I need for a 10 × 10 slab?",
      answer:
        "At 4 inches thick, 56 bags of 80 lb fill it exactly. Buy 62 to have 10% in hand.",
    },
    {
      question: "How thick should a concrete slab be?",
      answer:
        "Four inches, or 10 cm, is common for paths, patios and sheds. Driveways for heavier cars are often poured at 5 to 6 inches. Follow your local rules or an engineer for anything that carries a building.",
    },
    {
      question: "How much does concrete weigh?",
      answer:
        "About 145 lb per cubic foot, which is close to two tons per cubic yard or 2.3 tonnes per cubic metre. Check that before you pour on a balcony or an old floor.",
    },
    {
      question: "Is cement the same as concrete?",
      answer:
        "No. Cement is the grey powder that binds. Concrete is cement with sand, stone and water. A bag of concrete mix has all the dry parts in it, while a bag of cement needs sand and stone added.",
    },
  ],
});
