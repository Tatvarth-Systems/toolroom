import { defineContent } from "@/catalog/types";

import { conversionRows } from "../_kit/units";
import { WEIGHT_UNITS } from "./logic";

export const content = defineContent({
  howTo: [
    "Enter a weight. You can mix units, as in 7 lb 6 oz or 11 st 4 lb.",
    "Pick the units under From and To, or tap a common pair such as kg → lb.",
    "Read the answer, with the multiplication behind it underneath.",
    "Scroll down for the same weight in every other unit, from micrograms to tonnes.",
  ],
  sections: [
    {
      heading: "Kilograms and pounds",
      paragraphs: [
        "A pound is exactly 0.45359237 kg, so a kilogram is about 2.2046 pounds. To estimate, double the kilograms and add a tenth: 70 kg becomes 140 + 14 = 154 lb, against a true 154.32 lb.",
        "Going the other way, halve the pounds and take off a tenth. A 50 lb airline bag comes to about 22.5 kg. The exact figure is 22.68 kg, which is why that limit is printed as 23 kg.",
      ],
      formula: [
        "Pounds = Kilograms ÷ 0.45359237",
        "Kilograms = Pounds × 0.45359237",
      ],
      table: {
        caption: "Kilograms to pounds",
        head: ["Kilograms", "Pounds", "Stone"],
        rows: conversionRows(
          WEIGHT_UNITS,
          "kg",
          ["lb", "st"],
          [1, 5, 10, 23, 50, 60, 70, 80, 100],
          2,
        ),
      },
    },
    {
      heading: "Two kinds of ounce",
      paragraphs: [
        "Food, parcels and babies are weighed in ordinary ounces of about 28.35 g, sixteen to the pound. Gold and silver are priced in troy ounces of about 31.1 g. A troy ounce is nearly 10% heavier, so mixing them up is an expensive mistake when comparing metal prices.",
        "A fluid ounce is something else again. It measures space, not weight, and belongs in the [volume converter](/tools/volume-converter).",
      ],
    },
    {
      heading: "Tola, carat and quintal",
      paragraphs: [
        "A tola is 180 grains, which is 11.6638 g. Gold in India is now quoted per 10 g, and some people loosely call that a tola. The gap is over 16%, so ask which one a price refers to.",
        "Gemstones are weighed in metric carats of exactly 0.2 g. That has nothing to do with the karat that states how pure gold is. A quintal, the unit used for grain and other farm prices, is 100 kg.",
      ],
      table: {
        caption: "Indian and jewellery weights",
        head: ["Unit", "In grams", "In kilograms"],
        rows: ["ct", "tola", "ozt", "quintal"].map(
          (id) => conversionRows(WEIGHT_UNITS, id, ["g", "kg"], [1])[0],
        ),
      },
    },
    {
      heading: "Three different tons",
      paragraphs: [
        "The metric tonne is 1,000 kg. The US ton is 2,000 lb, about 907 kg. The older UK ton is 2,240 lb, about 1,016 kg. For freight or building material, check which one the quote uses: ten US tons are almost a full tonne short of ten metric tonnes.",
      ],
    },
  ],
  useCases: [
    "Checking luggage against an airline limit in the other unit.",
    "Turning a birth weight in kilograms into pounds and ounces for family abroad.",
    "Comparing gold prices quoted per tola, per 10 g and per ounce.",
    "Following a gym plan written in pounds with plates marked in kilograms.",
    "Working out a grain price per kilogram from a rate per quintal.",
  ],
  faq: [
    {
      question: "How many pounds is 1 kg?",
      answer: "About 2.20462 pounds, or 2 lb 3.27 oz.",
    },
    {
      question: "How many grams are in one tola?",
      answer:
        "11.6638 grams, rounded to four decimals. Some shops use the word loosely for 10 grams, so confirm the weight in grams before you pay.",
    },
    {
      question: "How much is 1 stone in kg?",
      answer: "A stone is 14 pounds, which is 6.35029318 kg.",
    },
    {
      question: "How many kg are in a quintal?",
      answer: "100 kg. Ten quintals make one metric tonne.",
    },
    {
      question: "Is mass the same as weight?",
      answer:
        "In everyday use, yes, and this page treats them alike. In physics, mass is how much matter there is, and weight is the force of gravity on it, measured in newtons.",
    },
  ],
});
