import { defineContent } from "@/catalog/types";

import { conversionRows } from "../_kit/units";
import { AREA_UNITS } from "./logic";

export const content = defineContent({
  howTo: [
    "Type an area, or the two sides of a room such as 12 x 10.",
    "Choose the units. For two sides measured in feet, leave From on square feet.",
    "Read the answer, then look below it for gaj, acres, hectares and the rest.",
    "Tap a popular pair or the swap button to go the other way.",
  ],
  sections: [
    {
      heading: "Square feet and square metres",
      paragraphs: [
        "A foot is 0.3048 m, so a square foot is 0.3048 × 0.3048 = 0.09290304 square metres. In the other direction one square metre is about 10.764 square feet. A flat of 1,200 sq ft is 111.48 square metres.",
        "To estimate, divide square feet by 10 and take off a little. To go from metres to feet, multiply by 10 and add a little.",
      ],
      formula: [
        "Square metres = Square feet × 0.09290304",
        "Square feet = Square metres ÷ 0.09290304",
      ],
      table: {
        caption: "Flat and plot sizes",
        head: ["Square feet", "Square metres", "Square yards (gaj)"],
        rows: conversionRows(
          AREA_UNITS,
          "ft2",
          ["m2", "yd2"],
          [100, 450, 600, 900, 1000, 1200, 1500, 2400],
          2,
        ),
      },
    },
    {
      heading: "Why you can't use the length factor",
      paragraphs: [
        "There are 3 feet in a yard but 9 square feet in a square yard, because the 3 counts once for each side. The same happens with metres: 100 cm make a metre, yet 10,000 square centimetres make a square metre.",
        "Many wrong tile and paint orders start here. If you have lengths, convert them with the [length converter](/tools/length-converter) before multiplying, or multiply first and convert the area on this page. Don't mix the two.",
      ],
    },
    {
      heading: "Gaj and plots",
      paragraphs: [
        "In North India plots are often sold by the gaj, which here means a square yard. One gaj is exactly 9 square feet, so a 200 gaj plot is 1,800 square feet and a 1,500 square foot plot is about 166.67 gaj.",
        "Bigha, katha, guntha, cent, kanal and marla are on the [land area converter](/tools/land-area-converter), because the size of some of them depends on the state.",
      ],
    },
    {
      heading: "Acres and hectares",
      paragraphs: [
        "An acre is 43,560 square feet. A hectare is 10,000 square metres, the same as a square with 100 m sides. One hectare is about 2.471 acres.",
      ],
      table: {
        caption: "Acres to other units",
        head: ["Acres", "Hectares", "Square feet"],
        rows: conversionRows(
          AREA_UNITS,
          "ac",
          ["ha", "ft2"],
          [0.25, 0.5, 1, 2, 5, 10],
        ),
      },
    },
    {
      heading: "Carpet area, built-up area and this page",
      paragraphs: [
        "A brochure may quote carpet area, built-up area or super built-up area. These measure different things, and no conversion factor turns one into another. Convert a figure only after you know which area it is, and compare two flats on carpet area.",
      ],
    },
  ],
  useCases: [
    "Comparing a flat listed in square metres with one in square feet.",
    "Finding a room's floor area from its two sides before buying tiles.",
    "Turning a plot size in gaj into square feet for a builder.",
    "Reading farm or project sizes given in hectares.",
  ],
  faq: [
    {
      question: "How many square feet are in one gaj?",
      answer:
        "9 square feet. A gaj used for land is one square yard, 3 feet by 3 feet.",
    },
    {
      question: "How do I find the area of a 12 by 10 foot room?",
      answer:
        "Multiply the sides: 120 square feet. Type 12 x 10 with From set to square feet, and you also get 11.148 square metres.",
    },
    {
      question: "How many square feet are in an acre?",
      answer: "43,560. That is a square with sides of about 208.7 feet.",
    },
    {
      question: "Can I enter feet and inches for the sides?",
      answer:
        "Not directly. Turn the inches into a decimal first by dividing by 12, so 10 feet 6 inches is 10.5.",
    },
    {
      question: "Is 1 square metre equal to 3.28 square feet?",
      answer:
        "No. One metre is about 3.28 feet, but one square metre is 3.28 × 3.28, or about 10.76 square feet.",
    },
  ],
});
