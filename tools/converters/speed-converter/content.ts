import { defineContent } from "@/catalog/types";

import { conversionRows } from "../_kit/units";
import { clockTime, SPEED_UNITS } from "./logic";

export const content = defineContent({
  howTo: [
    "Enter a speed, such as 100 or 60 mph.",
    "Choose the units, or tap a pair such as km/h → mph.",
    "Read the answer, with the running pace and the time to cover 100 km below it.",
    "Swap the units to convert back.",
  ],
  sections: [
    {
      heading: "Kilometres per hour and miles per hour",
      paragraphs: [
        "A mile is 1.609344 km, so divide km/h by that figure to get mph. A limit of 100 km/h is about 62 mph. To estimate, multiply km/h by 6 and drop the last digit, which gives 60 mph and is close enough to judge a road sign.",
        "If you drive abroad, look at which unit the signs use before you look at the number. The UK and the US post limits in mph. India and most of Europe use km/h.",
      ],
      formula: ["mph = km/h ÷ 1.609344", "km/h = mph × 1.609344"],
      table: {
        caption: "Speeds in km/h, mph and m/s",
        head: ["km/h", "mph", "m/s"],
        rows: conversionRows(
          SPEED_UNITS,
          "kmh",
          ["mph", "ms"],
          [20, 30, 50, 60, 80, 100, 120, 160],
          1,
        ),
      },
    },
    {
      heading: "Metres per second in physics problems",
      paragraphs: [
        "Multiply m/s by 3.6 to get km/h, and divide km/h by 3.6 to get m/s. The 3.6 comes from 3,600 seconds in an hour over 1,000 metres in a kilometre. Textbooks often write it as 5/18, which is the same thing: 72 km/h × 5/18 = 20 m/s.",
        "Many motion problems go wrong because the speed stays in km/h while the time is in seconds. Convert to m/s first.",
      ],
      formula: ["km/h = m/s × 3.6", "m/s = km/h × 5/18"],
    },
    {
      heading: "Knots",
      paragraphs: [
        "A knot is one nautical mile an hour, exactly 1.852 km/h. Ships, aircraft and cyclone warnings use it. A wind of 64 knots, the point where hurricane strength begins on the Beaufort scale, is about 118.5 km/h.",
      ],
    },
    {
      heading: "Speed as a running pace",
      paragraphs: [
        "Treadmills show speed, while runners talk about minutes per kilometre. Pace is the other way up: divide 60 by the speed in km/h. At 10 km/h that is 6:00 per kilometre, and at 12 km/h it is 5:00.",
        "Because it is upside down, small changes matter more when you are slow. Going from 6 to 7 km/h saves about 1:26 on every kilometre. Going from 14 to 15 km/h saves about 17 seconds.",
      ],
      table: {
        caption: "Treadmill speed and pace",
        head: ["Speed", "Pace per km", "Pace per mile"],
        rows: [6, 8, 10, 12, 15].map((speed) => [
          `${speed} km/h`,
          `${clockTime(3600 / speed)}`,
          `${clockTime((3600 * 1.609344) / speed)}`,
        ]),
      },
    },
  ],
  useCases: [
    "Reading a speedometer or road sign in the other unit.",
    "Changing km/h to m/s for a physics problem.",
    "Turning a treadmill speed into a pace per kilometre.",
    "Making sense of wind speeds given in knots.",
  ],
  faq: [
    { question: "How fast is 60 mph in km/h?", answer: "About 96.56 km/h." },
    {
      question: "How do I convert m/s to km/h?",
      answer: "Multiply by 3.6. A speed of 10 m/s is 36 km/h.",
    },
    {
      question: "How fast is 1 knot?",
      answer: "1.852 km/h, or about 1.15 mph.",
    },
    { question: "What is 120 km/h in mph?", answer: "About 74.6 mph." },
    {
      question: "What pace is 10 km/h?",
      answer:
        "6 minutes per kilometre, or about 9 minutes 39 seconds per mile.",
    },
  ],
});
