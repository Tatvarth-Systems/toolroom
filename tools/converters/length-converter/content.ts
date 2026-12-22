import { defineContent } from "@/catalog/types";

import { conversionRows } from "../_kit/units";
import { LENGTH_UNITS } from "./logic";

export const content = defineContent({
  howTo: [
    "Type a length. A plain number, a fraction such as 3/8 or a height such as 5 ft 8 in all work.",
    "Choose the units under From and To, or tap a popular pair such as cm → in.",
    "Read the answer at the top. Every other unit is listed below it.",
    "Set Decimals if you need a rounder or more exact figure, then copy the result.",
  ],
  sections: [
    {
      heading: "Centimetres and inches",
      paragraphs: [
        "One inch is exactly 2.54 cm. That is a definition, not a measurement, so the conversion never carries an error of its own. To go from centimetres to inches, divide by 2.54. To go from inches to centimetres, multiply by it.",
        "For a quick estimate, four inches is about 10 cm. A 6-inch phone screen is therefore about 15 cm from corner to corner.",
      ],
      formula: ["Inches = Centimetres ÷ 2.54", "Centimetres = Inches × 2.54"],
      table: {
        caption: "Inches to centimetres and millimetres",
        head: ["Inches", "Centimetres", "Millimetres"],
        rows: conversionRows(
          LENGTH_UNITS,
          "in",
          ["cm", "mm"],
          [1, 2, 5, 6, 10, 12, 24, 32, 36, 55],
        ),
      },
    },
    {
      heading: "Heights in feet and centimetres",
      paragraphs: [
        "Forms, passports and gyms ask for height in different ways. Type it the way you know it, such as `5'8` or `5 ft 8 in`, and the converter adds the two parts before converting.",
        "The usual slip is to read 5.8 feet as 5 feet 8 inches. A foot has 12 inches, not 10, so 5.8 feet is 5 feet 9.6 inches. That is a difference of about 4 cm on a form.",
      ],
      table: {
        caption: "Height chart",
        head: ["Height", "In centimetres"],
        rows: [60, 62, 64, 66, 68, 70, 72, 74].map((inches) => [
          `${Math.floor(inches / 12)} ft ${inches % 12} in`,
          ...conversionRows(LENGTH_UNITS, "in", ["cm"], [inches])[0].slice(1),
        ]),
      },
    },
    {
      heading: "Kilometres, miles and nautical miles",
      paragraphs: [
        "A mile is exactly 1.609344 km. To estimate in your head, multiply miles by 8 and divide by 5: 50 miles is about 80 km, and the exact figure is 80.4672 km.",
        "Ships and aircraft use the nautical mile, which is longer at exactly 1.852 km. A distance in nautical miles read as ordinary miles comes out about 13% short. Speeds in knots have their own page, the [speed converter](/tools/speed-converter).",
      ],
    },
    {
      heading: "Fractions of an inch",
      paragraphs: [
        "Tape measures, drill bits and pipe sizes in inches use halves, quarters, eighths and sixteenths. The “On a tape measure” line rounds your length to the nearest sixteenth, so 70 cm shows as 27 9/16 in, a mark you can find on the tape.",
        "A sixteenth of an inch is about 1.6 mm. If a part has to fit more tightly than that, work from the decimal figure instead.",
      ],
    },
  ],
  useCases: [
    "Filling in a height on a form that wants centimetres.",
    "Checking a sofa or fridge listed in inches against a room measured in feet.",
    "Turning a race or road distance from miles into kilometres.",
    "Reading a drawing in millimetres with a tape marked in inches.",
    "Checking homework on metric and imperial lengths.",
  ],
  faq: [
    {
      question: "How many cm is 5 feet 8 inches?",
      answer: "172.72 cm. Five feet is 152.4 cm and eight inches is 20.32 cm.",
    },
    {
      question: "How many feet are in a metre?",
      answer:
        "About 3.28084. A metre is a little over 3 feet 3 inches, so a 3-metre ceiling is just under 9 feet 10 1/8 inches high.",
    },
    {
      question: "Is a gaj the same as a yard?",
      answer:
        "Yes. When fabric or plots are sold in gaj, one gaj is one yard, or 91.44 cm. For plots, gaj usually means a square yard, which is an area.",
    },
    {
      question: "Which is longer, a mile or a kilometre?",
      answer:
        "A mile. One mile is about 1.61 km, so a kilometre is roughly six tenths of a mile.",
    },
    {
      question: "Why do I get 5 feet 9.6 inches for 5.8 feet?",
      answer:
        "Because the .8 is eight tenths of a foot, and a foot has 12 inches. Eight tenths of 12 is 9.6. To enter five feet eight, type 5 ft 8 in.",
    },
  ],
});
