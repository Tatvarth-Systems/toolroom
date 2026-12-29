import { defineContent } from "@/catalog/types";

import { conversionRows } from "../_kit/units";
import { TEMPERATURE_UNITS } from "./logic";

export const content = defineContent({
  howTo: [
    "Type a temperature. Below zero is fine, as in -40.",
    "Choose the scales under From and To, or tap °C → °F or °F → °C.",
    "Read the answer and follow the formula worked through with your own number.",
    "Use the swap button to go back the other way.",
  ],
  sections: [
    {
      heading: "Celsius to Fahrenheit and back",
      paragraphs: [
        "The two scales start at different points and have degrees of different sizes, so one multiplication isn't enough. Water freezes at 0 °C and 32 °F, which is where the 32 comes from. From freezing to boiling is 100 Celsius degrees but 180 Fahrenheit degrees, which gives the 9/5.",
        "The order matters. From Celsius, multiply first and add 32 last. From Fahrenheit, take away 32 first. Doing it the wrong way round is the most common error in homework.",
      ],
      formula: [
        "°F = °C × 9/5 + 32",
        "°C = (°F − 32) × 5/9",
        "K = °C + 273.15",
      ],
      table: {
        caption: "Celsius to Fahrenheit chart",
        head: ["Celsius", "Fahrenheit", "Kelvin"],
        rows: conversionRows(
          TEMPERATURE_UNITS,
          "c",
          ["f", "k"],
          [-40, -18, 0, 10, 20, 25, 30, 37, 40, 45, 100],
          2,
        ),
      },
    },
    {
      heading: "A quick way to do it in your head",
      paragraphs: [
        "Double the Celsius figure and add 30. For 25 °C that gives 80 °F, and the true answer is 77 °F. It is good enough for the weather, and it drifts further out as the temperature climbs. At 180 °C it is 34 degrees too high, so don't use it for an oven.",
        "One pair needs no sum at all: −40 is the same on both scales.",
      ],
    },
    {
      heading: "Body temperature and fever",
      paragraphs: [
        "The familiar 98.6 °F is exactly 37 °C. Healthy people vary by a few tenths either side, and a reading under the arm tends to be lower than one in the mouth. Many doctors treat 100.4 °F, which is 38 °C, as the start of a fever. This page only converts the number. For what a reading means for you or your child, ask a doctor.",
      ],
      table: {
        caption: "Thermometer readings",
        head: ["Fahrenheit", "Celsius"],
        rows: conversionRows(
          TEMPERATURE_UNITS,
          "f",
          ["c"],
          [97, 98.6, 99.5, 100.4, 102, 104],
          1,
        ),
      },
    },
    {
      heading: "Oven settings",
      paragraphs: [
        "Recipes from the US give oven heat in Fahrenheit. Ovens sold in India and Europe are marked in Celsius, usually in steps of 10, so round to the nearest mark. For a fan oven, many recipes suggest going about 20 °C lower than the conventional setting. The [recipe scaler](/tools/recipe-scaler) lists gas marks too.",
      ],
      table: {
        caption: "Common oven temperatures",
        head: ["Fahrenheit", "Celsius"],
        rows: conversionRows(
          TEMPERATURE_UNITS,
          "f",
          ["c"],
          [300, 325, 350, 375, 400, 425, 450],
          0,
        ),
      },
    },
    {
      heading: "Kelvin and Rankine",
      paragraphs: [
        "Science uses kelvin, which starts at absolute zero, the coldest anything can be. One kelvin is the same size as one Celsius degree, so only the starting point moves. Rankine does the same for Fahrenheit and turns up in some American engineering. The converter won't accept a temperature below absolute zero, −273.15 °C.",
      ],
    },
  ],
  useCases: [
    "Reading a thermometer or weather app set to the other scale.",
    "Baking from an American recipe in a Celsius oven.",
    "Checking science homework with each step shown.",
    "Setting an air conditioner or fridge described in Fahrenheit.",
  ],
  faq: [
    {
      question: "What is 100 °F in Celsius?",
      answer:
        "About 37.78 °C. Take away 32 to get 68, then multiply by 5 and divide by 9.",
    },
    {
      question: "What is 180 °C in Fahrenheit?",
      answer:
        "356 °F. American recipes usually write this as 350 °F, which is about 177 °C.",
    },
    {
      question: "Is 40 °C hot?",
      answer:
        "Yes. It is 104 °F: a very hot day outdoors, and a high fever as a body temperature.",
    },
    {
      question: "Why isn't 20 °C twice as hot as 10 °C?",
      answer:
        "Because zero on the Celsius scale is only where water freezes, not where heat runs out. In kelvin they are 293.15 and 283.15, so the difference is about 3.5%.",
    },
    {
      question: "Do I say degrees kelvin?",
      answer:
        "No. The unit is simply the kelvin, so 300 K is read as 300 kelvin, without the word degrees or the ° sign.",
    },
  ],
});
