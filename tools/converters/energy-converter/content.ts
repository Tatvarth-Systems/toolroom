import { defineContent } from "@/catalog/types";

import { conversionRows } from "../_kit/units";
import { ENERGY_UNITS } from "./logic";

export const content = defineContent({
  howTo: [
    "Type an amount of energy, such as 250 or 1.5 kWh.",
    "Choose the unit it is in. For food, pick Food calories.",
    "Choose the unit you want and read the answer.",
    "Check the lists below for joules, kWh, BTU and the rest.",
  ],
  sections: [
    {
      heading: "Which calorie do you mean?",
      paragraphs: [
        "Food calories and science calories share a name but not a size. The calorie on a biscuit packet is a kilocalorie, 1,000 of the small calories used in a chemistry class. A snack of 250 calories holds 250 kcal, which is 250,000 small calories.",
        "On this page, choose Food calories for anything to do with eating or exercise. If you type `250 calories` it is read that way too, while `250 cal` means the small unit.",
      ],
      formula: ["1 kcal = 1,000 cal = 4.184 kJ"],
      table: {
        caption: "Food energy",
        head: ["Food calories", "Kilojoules"],
        rows: conversionRows(
          ENERGY_UNITS,
          "kcal",
          ["kj"],
          [50, 100, 150, 200, 250, 500, 1000, 2000],
          0,
        ),
      },
    },
    {
      heading: "Why packets show both kcal and kJ",
      paragraphs: [
        "Kilojoules are the metric unit, and labels in many countries print both. To estimate kilojoules, multiply the calories by 4 and add a little. Packets may differ by a few kilojoules, because food law gives rounded factors for protein, fat and carbohydrate, and each is rounded separately.",
      ],
    },
    {
      heading: "Units on an electricity bill",
      paragraphs: [
        "One unit on an Indian electricity bill is one kilowatt-hour: the energy used by a 1,000-watt heater in an hour. That is 3.6 million joules, or about 860 food calories. A day's food of 2,000 kcal holds about 2.3 units.",
        "A kilowatt and a kilowatt-hour are different things. A kilowatt is how fast energy is used, and a kilowatt-hour is how much was used. For kilowatts, horsepower and AC tons, use the [power converter](/tools/power-converter).",
      ],
      formula: ["Energy (kWh) = Power (kW) × Time (hours)"],
      table: {
        caption: "Electricity units in other terms",
        head: ["kWh", "Megajoules", "BTU", "Food calories"],
        rows: conversionRows(
          ENERGY_UNITS,
          "kwh",
          ["mj", "btu", "kcal"],
          [1, 5, 10, 100],
          0,
        ),
      },
    },
    {
      heading: "BTU and therms",
      paragraphs: [
        "A BTU is roughly the heat that warms one pound of water by 1 °F. That is about 1,055 joules, or a single matchstick burning all the way down. Gas in the US and older UK bills is counted in therms of 100,000 BTU, which is about 29.3 kWh.",
        "Air conditioners are often advertised in BTU when the seller means BTU per hour. That is a rate of cooling, not an amount of energy.",
      ],
    },
  ],
  useCases: [
    "Reading a food label that shows only kilojoules.",
    "Turning a gas bill in therms into kWh to compare with electricity.",
    "Converting joules to calories in a chemistry problem.",
    "Explaining an electricity unit to a class in everyday terms.",
  ],
  faq: [
    {
      question: "How many kJ are in 100 calories?",
      answer: "418.4 kJ for 100 food calories.",
    },
    {
      question: "How many joules are in 1 unit of electricity?",
      answer: "3,600,000. One unit is one kilowatt-hour, or 3.6 megajoules.",
    },
    { question: "How many BTU are in 1 kWh?", answer: "About 3,412." },
    {
      question: "Is a kilocalorie the same as a Calorie?",
      answer:
        "Yes. Calorie with a capital C is another way to write kilocalorie. Most packets and apps drop the capital, which is where the confusion starts.",
    },
    {
      question: "Why do some sources use 4.1868 instead of 4.184?",
      answer:
        "There are several calories in science. This page uses the thermochemical calorie of exactly 4.184 J. The International Table calorie is 4.1868 J, a difference of less than 0.1%.",
    },
  ],
});
