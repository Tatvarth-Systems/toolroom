import { defineContent } from "@/catalog/types";

import { conversionRows } from "../_kit/units";
import { VOLUME_UNITS } from "./logic";

export const content = defineContent({
  howTo: [
    "Enter an amount, such as 2, 1 1/2 or 750 ml.",
    "Choose From and To. US and imperial gallons, pints and fluid ounces are listed separately.",
    "Read the answer and the multiplication behind it.",
    "Check the lists below for the same volume in every unit.",
  ],
  sections: [
    {
      heading: "US and UK gallons are different sizes",
      paragraphs: [
        "A US gallon is 3.785411784 litres. An imperial gallon, used in the UK, is 4.54609 litres, about 20% more. That is why fuel economy in miles per gallon looks better in a British car review than in an American one for the same car.",
        "Pints differ too. A US pint is about 473 ml and a British pint about 568 ml. Before converting, check where the figure comes from. American recipes, fuel prices and aquarium sizes use US measures.",
      ],
      formula: [
        "Litres = US gallons × 3.785411784",
        "Litres = Imperial gallons × 4.54609",
      ],
      table: {
        caption: "Gallons to litres",
        head: ["Gallons", "If US gallons", "If imperial gallons"],
        rows: [1, 2, 5, 10, 20, 50].map((value) => [
          String(value),
          conversionRows(VOLUME_UNITS, "us-gal", ["l"], [value], 2)[0][1],
          conversionRows(VOLUME_UNITS, "uk-gal", ["l"], [value], 2)[0][1],
        ]),
      },
    },
    {
      heading: "Fluid ounces and millilitres",
      paragraphs: [
        "A US fluid ounce is about 29.57 ml and an imperial one about 28.41 ml. For a drink the difference hardly shows. The usual US can of 12 fl oz is about 355 ml.",
        "A fluid ounce measures space, while an ounce measures weight. They come close only for water. Eight fluid ounces of honey weigh far more than eight ounces, so convert weights with the [weight converter](/tools/weight-converter).",
      ],
      table: {
        caption: "US fluid ounces to millilitres",
        head: ["US fluid ounces", "Millilitres", "US cups"],
        rows: conversionRows(
          VOLUME_UNITS,
          "us-floz",
          ["ml", "cup"],
          [1, 2, 4, 8, 12, 16, 20],
          2,
        ),
      },
    },
    {
      heading: "Cups and spoons",
      paragraphs: [
        "The cup on this page is the US customary cup of about 236.6 ml. Cup sets sold in India and Australia are often 250 ml, and US food labels round the cup to 240 ml. A US tablespoon is about 14.8 ml, close to the 15 ml spoon used in most countries.",
        "In most recipes these small differences don't matter as long as you use one set of cups throughout, because the proportions stay the same.",
      ],
    },
    {
      heading: "Tanks, cement and cubic feet",
      paragraphs: [
        "One cubic foot holds about 28.32 litres, and a cubic metre holds exactly 1,000 litres. For a rectangular tank, multiply length, width and height in feet to get cubic feet, then convert. A tank of 5 × 4 × 3 ft is 60 cubic feet, or about 1,699 litres.",
      ],
    },
  ],
  useCases: [
    "Following an American recipe with a measuring jug in millilitres.",
    "Comparing fuel prices per gallon and per litre.",
    "Finding how many litres a water tank or aquarium holds.",
    "Ordering ready-mix concrete in cubic metres from a plan in cubic feet.",
  ],
  faq: [
    {
      question: "How many litres are in a gallon?",
      answer:
        "3.785 litres in a US gallon and 4.546 litres in an imperial (UK) gallon.",
    },
    {
      question: "How many ml is 1 cup?",
      answer:
        "A US customary cup is about 236.6 ml. Metric cups are 250 ml, so check which set your recipe was written for.",
    },
    {
      question: "Is 1 ml the same as 1 cc?",
      answer:
        "Yes. A cubic centimetre and a millilitre are the same volume, so a 5 cc syringe holds 5 ml. You can type cc in the amount box.",
    },
    {
      question: "How many litres are in a cubic foot?",
      answer: "About 28.317 litres.",
    },
    {
      question: "Does 1 litre weigh 1 kg?",
      answer:
        "Only for water, and nearly rather than exactly. Oil is lighter and honey is heavier, so a litre of either doesn't weigh a kilogram.",
    },
  ],
});
