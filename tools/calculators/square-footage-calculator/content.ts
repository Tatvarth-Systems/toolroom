import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Measure the length and width of the room along the floor, wall to wall.",
    "Type the sizes. Feet and inches can go in as 12' 6\", 12 ft 6 in or 12.5.",
    "Split an odd shape into rectangles, triangles or circles, and add an area for each.",
    "Take away what you don't need, such as a chimney breast or a kitchen island.",
    "Add a waste allowance and a price if you are buying flooring, turf or carpet.",
  ],
  sections: [
    {
      heading: "How to work out square feet",
      paragraphs: [
        "Multiply the length by the width, both in feet. A room of 14 ft 6 in by 12 ft is 14.5 × 12 = 174 sq ft. Add an alcove of 8 × 5 ft, which is 40 sq ft, and the total is 214 sq ft.",
        "The usual mistake is to write 14 ft 6 in as 14.6. Six inches are half a foot, so it has to be 14.5. Over a whole house, that slip adds up to several square feet. Here you can type the inches as you read them off the tape.",
      ],
      formula: [
        "Rectangle = Length × Width",
        "Triangle = Base × Height ÷ 2",
        "Circle = 3.1416 × (Diameter ÷ 2)²",
        "Two parallel sides = (Side 1 + Side 2) ÷ 2 × Distance between them",
      ],
      table: {
        caption: "Inches as a part of a foot",
        head: ["Inches", "Feet", "Inches", "Feet"],
        rows: [
          ["1", "0.083", "7", "0.583"],
          ["2", "0.167", "8", "0.667"],
          ["3", "0.25", "9", "0.75"],
          ["4", "0.333", "10", "0.833"],
          ["5", "0.417", "11", "0.917"],
          ["6", "0.5", "12", "1"],
        ],
      },
    },
    {
      heading: "Rooms that aren't a plain rectangle",
      paragraphs: [
        "Cut an L-shaped room into two rectangles with one imaginary line, measure both and add them. For a bay window, use the shape with two parallel sides: the wide opening, the narrow front and the depth. Half a circle is a circle with half the count, so work out the full circle and halve it.",
        "Sometimes it is quicker to go the other way. Measure the room as one big rectangle and take away the corner that is missing. Choose Take this away on the second area.",
      ],
    },
    {
      heading: "Square feet, square yards and square metres",
      paragraphs: [
        "A square yard is 3 ft by 3 ft, so it holds 9 square feet, not 3. A square metre is about 10.76 square feet. Carpet is often priced by the square yard in the US and by the square metre in the UK and Australia. A price of $27 a square yard is $3 a square foot.",
        "Inches work the same way. A square foot is 12 by 12 inches, or 144 square inches. If you measured in inches, choose inches above, or multiply the two sides and divide by 144. To convert an area you already know, use the [area converter](/tools/area-converter).",
      ],
    },
    {
      heading: "The square footage of a house",
      paragraphs: [
        "Add every finished room, hall and staircase. For a listing in the US, appraisers usually measure the outside walls and count only finished space above the ground, so a garage or basement is stated separately. In the UK, agents tend to give the area inside the walls. That is why your own total can differ from the one in the advert.",
      ],
    },
  ],
  useCases: [
    "Ordering laminate, carpet or turf without a second trip to the shop.",
    "Checking the floor area in a rental or property advert.",
    "Pricing a cleaning, painting or flooring job by the square foot.",
    "Comparing the rent of two offices per square foot.",
  ],
  faq: [
    {
      question: "How many square feet is a 12 × 12 room?",
      answer:
        "144 square feet, which is 16 square yards or about 13.4 square metres. Buy around 10% more than that for flooring.",
    },
    {
      question: "How do I calculate the cost per square foot?",
      answer:
        "Divide the full price by the area. A job of $1,200 over 240 sq ft costs $5 a square foot. To go the other way, enter the price per square foot above.",
    },
    {
      question: "How do I measure a room with sloping ceilings?",
      answer:
        "For flooring, measure the floor and ignore the ceiling. For a property listing there are rules on the lowest height that counts, and they differ between countries.",
    },
    {
      question: "Do closets and built-in wardrobes count?",
      answer:
        "For a floor covering, count them if the material goes inside. In a house's total area, closets normally count as part of the room.",
    },
    {
      question: "How much extra should I order?",
      answer:
        "About 10% for planks and tiles in straight rows, and 15% for diagonal patterns or rooms with many corners. Carpet comes in fixed widths, so ask the shop to plan the cuts.",
    },
  ],
});
