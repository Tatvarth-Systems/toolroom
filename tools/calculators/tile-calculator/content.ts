import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose feet or metres and enter the size of the floor or wall. Add more areas for an L-shaped room or several walls.",
    "Pick the tile size, or enter your own in millimetres.",
    "Enter the gap between tiles and the extra for waste.",
    "Enter how many tiles come in a box. It is printed on the box or the product page.",
    "Read how many boxes to buy, with the cost if you entered a price.",
  ],
  sections: [
    {
      heading: "How the count works",
      paragraphs: [
        "Each tile covers its own size plus the gap beside it. A 600 × 600 mm tile with a 2 mm gap covers 0.3624 sq m. A 12 × 10 ft room is 11.15 sq m, so it takes 30.8 tiles. Add 10% for waste and round up, and you need 34. In boxes of four, that means 9 boxes, or 36 tiles.",
      ],
      formula: [
        "Tiles = Area ÷ (Tile length + gap) ÷ (Tile width + gap)",
        "To buy = Tiles × (1 + Waste), rounded up to full boxes",
      ],
      table: {
        caption: "Tiles for 100 sq ft, with a 2 mm gap and 10% extra",
        head: ["Tile size", "Tiles"],
        rows: [
          ["300 × 300 mm (1 × 1 ft)", "113"],
          ["300 × 600 mm (1 × 2 ft)", "57"],
          ["600 × 600 mm (2 × 2 ft)", "29"],
          ["800 × 800 mm (32 × 32 in)", "16"],
          ["600 × 1200 mm (2 × 4 ft)", "15"],
        ],
      },
    },
    {
      heading: "How much extra to buy",
      paragraphs: [
        "Tiles at the edges have to be cut, and a few will break. Around 10% extra is usual for straight rows in a plain room. Go to 15% or more for a diagonal or herringbone pattern, a small room with many corners, or very large tiles, where one bad cut wastes a lot.",
        "Buy it all at once. Tiles from another batch can differ slightly in shade and size, so check that every box shows the same batch number. Keep a few spare tiles after the work is done. Matching one five years later is close to impossible.",
      ],
    },
    {
      heading: "A 2 × 2 tile isn't quite 2 feet",
      paragraphs: [
        "Tiles are sold by names in feet but made in millimetres. A “2 × 2” tile is 600 mm wide, and two feet are 609.6 mm. The difference looks small, but over a 100 sq ft floor it comes to almost one whole tile. That is why this page counts in millimetres.",
      ],
    },
    {
      heading: "Rooms that aren't rectangles",
      paragraphs: [
        "Break the shape into rectangles and add each one. For an L-shaped room, add two. For a bathroom, add each wall by its length and height. For a door or a window, either leave it out of the wall or keep it as part of your extra.",
        "The count goes by area. With large tiles in a narrow space, sketch the rows as well, because an offcut can't always be used elsewhere.",
      ],
    },
  ],
  useCases: [
    "Buying floor tiles for a bedroom or a hall.",
    "Tiling a bathroom, one wall at a time.",
    "Checking a contractor's quantity before you pay.",
    "Comparing the cost of two tile sizes for the same room.",
  ],
  faq: [
    {
      question: "How many 2 × 2 tiles do I need for 100 sq ft?",
      answer:
        "29, with a 2 mm gap and 10% extra. That is 8 boxes if they come in fours.",
    },
    {
      question: "How many tiles are in a box?",
      answer:
        "It depends on the size and the brand. 600 × 600 mm tiles often come in fours, but check the box.",
    },
    {
      question: "How much wastage should I allow for tiles?",
      answer:
        "About 10% for straight rows and 15% or more for diagonal and herringbone patterns.",
    },
    {
      question: "What gap should I leave between tiles?",
      answer:
        "Follow the tile maker's advice. 2 to 3 mm is common for floor tiles with straight, machine-cut edges, and rougher tiles need more.",
    },
    {
      question: "How do I work out skirting?",
      answer:
        "Add up the length of the walls without the doors, and multiply by the skirting height. Enter that as another area.",
    },
  ],
});
