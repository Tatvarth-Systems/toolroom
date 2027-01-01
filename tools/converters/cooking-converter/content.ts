import { defineContent } from "@/catalog/types";

import { formatQuantity } from "../_kit/units";
import { INGREDIENTS } from "./logic";

export const content = defineContent({
  howTo: [
    "Pick the ingredient. A cup of flour and a cup of sugar don't weigh the same.",
    "Choose your cup size: US cups of about 237 ml, or metric cups of 250 ml.",
    "Type the amount from the recipe, such as 1 1/2 cups or 200 g.",
    "Read the weight at the top, or the cups and spoons to use just below.",
    "For anything not listed, choose Something else and type what one cup of it weighs.",
  ],
  sections: [
    {
      heading: "Why a cup has no single weight",
      paragraphs: [
        "A cup measures space. How much fits in that space depends on what you put in it. A level US cup of plain flour weighs about 120 g, the same cup of white sugar about 198 g, and a cup of honey about 336 g. One cups-to-grams figure for every ingredient is wrong for nearly all of them.",
        "The table gives the weights this page uses. Dry goods and butter follow a published baking chart. Liquids are worked out from their density.",
      ],
      formula: ["Grams = Cups × Weight of one cup of that ingredient"],
      table: {
        caption: "Grams in level US measures",
        head: ["Ingredient", "1 cup", "1/2 cup", "1 tablespoon"],
        rows: INGREDIENTS.map(({ name, gramsPerCup }) => [
          name,
          ...[gramsPerCup, gramsPerCup / 2].map(
            (grams) => `${formatQuantity(grams, 0)} g`,
          ),
          `${formatQuantity(gramsPerCup / 16, 1)} g`,
        ]),
      },
    },
    {
      heading: "How you fill the cup matters",
      paragraphs: [
        "Flour is where recipes go wrong. Push the cup into the bag and you pack in noticeably more flour than if you spoon it in and level the top with a knife. The result is a dry cake or a stiff dough. The weights here assume a spooned, level cup.",
        "Brown sugar is the opposite, because recipes expect it pressed down firmly. If a recipe gives grams, use a kitchen scale and skip the question.",
      ],
    },
    {
      heading: "US cups and metric cups",
      paragraphs: [
        "An American recipe means a cup of about 237 ml. Many cup sets sold in India and Australia hold 250 ml, nearly 6% more. If you use the same set for everything, the proportions stay right and most dishes come out fine. The mix-up starts when some ingredients are weighed and others go in by cup.",
        "Spoons differ a little as well. A US tablespoon is about 14.8 ml and a metric one 15 ml. Australian recipes usually mean a 20 ml tablespoon, so measure those as four teaspoons.",
      ],
    },
    {
      heading: "Turning grams back into cups",
      paragraphs: [
        "Type a weight such as `200 g` and the page shows it as cups and spoons to the nearest quarter teaspoon. It picks marks you will find on a normal set: quarter, third, half, two thirds and three quarters.",
        "To convert or resize a whole list of ingredients, paste it into the [recipe scaler](/tools/recipe-scaler). Oven heat and plain volumes have their own pages: the [temperature converter](/tools/temperature-converter) and the [volume converter](/tools/volume-converter).",
      ],
    },
  ],
  useCases: [
    "Following an American recipe with a kitchen scale.",
    "Measuring a recipe written in grams when you only have cups.",
    "Scaling a cake up or down by weight.",
    "Working out how much flour or rice to buy for a batch.",
  ],
  faq: [
    {
      question: "How many grams is 1 cup of flour?",
      answer:
        "About 120 g for a level US cup of plain flour, spooned in rather than scooped. A 250 ml metric cup holds about 127 g.",
    },
    {
      question: "How many grams is 1 cup of sugar?",
      answer:
        "About 198 g of white sugar in a US cup. Packed brown sugar is about 213 g, and icing sugar only about 113 g.",
    },
    {
      question: "How much is 100 g of butter in cups?",
      answer:
        "A little under half a cup. Half a US cup of butter is 113 g, which is also one American stick.",
    },
    {
      question: "Is 1 cup always 240 ml?",
      answer:
        "No. The US cup used in recipes is about 237 ml, US food labels round it to 240 ml, and metric cups are 250 ml.",
    },
    {
      question: "Why does my recipe site give a different weight?",
      answer:
        "Because each kitchen fills a cup differently. Published figures for a cup of flour run from about 120 g to 140 g. If the recipe's author gives a weight, use theirs.",
    },
  ],
});
