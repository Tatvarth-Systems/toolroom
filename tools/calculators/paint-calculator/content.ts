import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose feet or metres, then enter the room's length, width and wall height.",
    "Enter the number of doors and windows, and tick the ceiling if you will paint it.",
    "Enter the coats and the coverage per litre from the paint tin.",
    "Say if that coverage is for one coat or for all coats together.",
    "Read the litres and the tins to buy.",
  ],
  sections: [
    {
      heading: "Working out the area",
      paragraphs: [
        "Add the length and width, double it, and multiply by the height. That gives the four walls. A 12 × 10 ft room that is 10 ft high has 440 sq ft of wall. Take away a door (21 sq ft) and a window (16 sq ft) and 403 sq ft is left to paint. The ceiling adds another 120 sq ft.",
        "Floor area is not wall area. That room has a floor of 120 sq ft, less than a third of what you paint.",
      ],
      formula: [
        "Walls = 2 × (Length + Width) × Height",
        "Litres = Area × Coats ÷ Coverage for one coat",
      ],
      table: {
        caption:
          "Paint for two coats at 120 sq ft per litre per coat, 10 ft walls, one door, one window",
        head: ["Room", "Walls only", "Walls and ceiling"],
        rows: [
          ["8 × 6 ft", "4.1 litres", "4.9 litres"],
          ["10 × 10 ft", "6.1 litres", "7.7 litres"],
          ["12 × 10 ft", "6.7 litres", "8.7 litres"],
          ["15 × 12 ft", "8.4 litres", "11.4 litres"],
        ],
      },
    },
    {
      heading: "Read the coverage figure carefully",
      paragraphs: [
        "This is the easiest way to buy half or double what you need. Some tins give the coverage for one coat, and others for two coats together. Asian Paints, for example, lists one of its matt emulsions at 260 to 300 sq ft per litre for one coat and 130 to 150 for two.",
        "Those are test figures on a smooth, prepared wall. New plaster, rough walls and rollers all use more. The calculator begins with a cautious 120 sq ft per litre for each coat. Put in the figure from your own tin, and lower it if the wall is bare or rough.",
      ],
    },
    {
      heading: "How many coats?",
      paragraphs: [
        "Two coats suit most walls. Allow three when a light colour goes over a dark one, or for strong reds and yellows, which cover poorly. New plaster and patched areas need primer first. Primer is a separate product with its own coverage, so work it out on its own.",
      ],
    },
    {
      heading: "Buying the tins",
      paragraphs: [
        "The suggestion uses 1, 4, 10 and 20 litre tins, which are common sizes in India. Your brand may sell others. Compare prices before you buy: three 1 litre tins often cost more than one 4 litre tin.",
        "For a mixed shade, buy all the paint in one go, since two batches can differ slightly. Keep what is left, sealed and labelled with the shade code, for touch-ups.",
      ],
    },
  ],
  useCases: [
    "Making a shopping list before you paint a bedroom.",
    "Checking a painter's estimate for materials.",
    "Comparing two paints with different coverage and price.",
    "Working out the paint for a ceiling on its own.",
  ],
  faq: [
    {
      question: "How much paint do I need for a 12 × 10 room?",
      answer:
        "About 6.7 litres for two coats on the walls, with 10 ft walls and 120 sq ft per litre for each coat. With the ceiling, about 8.7 litres.",
    },
    {
      question: "How many square feet does 1 litre of paint cover?",
      answer:
        "Often 120 to 150 sq ft for one coat on an ordinary wall. Better paints on smooth walls can go further. Check the tin.",
    },
    {
      question: "Should I take away doors and windows?",
      answer:
        "Yes for the usual sizes. For a tiny window you can ignore it and treat the difference as spare paint.",
    },
    {
      question: "How do I work out one accent wall?",
      answer:
        "Choose I know the area and enter the wall's length times its height.",
    },
    {
      question: "Does the area include putty or primer?",
      answer:
        "No. They have their own coverage. Enter it, set the coats to 1 and work them out separately.",
    },
  ],
});
