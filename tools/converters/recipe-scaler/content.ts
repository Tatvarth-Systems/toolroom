import { defineContent } from "@/catalog/types";

import { OVEN, scaleLine } from "./logic";

const SAMPLE = [
  "1 cup milk",
  "3/4 cup sugar",
  "2 1/4 cups all-purpose flour",
  "1 tsp salt",
  "250 g rice",
] as const;

export const content = defineContent({
  howTo: [
    "Paste the ingredients, one on each line with the amount first.",
    "Scale by servings, by the size of your pan or by a number such as 0.5.",
    "Choose whether to keep the units, or change to metric or US cups.",
    "Copy the new list, and check the oven settings at the side.",
  ],
  sections: [
    {
      heading: "What you get",
      paragraphs: [
        "The page rewrites the amounts the way a cook would say them. Three teaspoons become a tablespoon, and 1.5 cups become 1 1/2 cups. Ranges such as “2-3 cloves” scale at both ends. Lines without an amount, such as “pinch of salt” or a heading, stay as they are.",
      ],
      table: {
        caption: "Some lines halved, doubled and in metric",
        head: ["Recipe", "Halved", "Doubled", "In metric"],
        rows: SAMPLE.map((line) => [
          line,
          scaleLine(line, 0.5).text,
          scaleLine(line, 2).text,
          scaleLine(line, 1, "metric").text,
        ]),
      },
    },
    {
      heading: "Changing the pan",
      paragraphs: [
        "What counts is the area of the base, not the width. A 9 inch round pan looks only a little bigger than an 8 inch one, but it needs 1.27 times the batter. An 8 inch square pan holds as much as a 9 inch round one. A 9 × 13 inch pan needs 1.84 times the batter of a 9 inch round.",
        "The page keeps the depth the same, so the cake bakes in roughly the same time. Fill a pan no more than two thirds full.",
      ],
      formula: [
        "Round pan = 3.14 × (Width ÷ 2)²",
        "Scale = Area of your pan ÷ Area of the recipe's pan",
      ],
    },
    {
      heading: "What doesn't scale",
      paragraphs: [
        "Baking time. A doubled recipe in two pans takes the usual time. In one deeper pan it takes longer, at a slightly lower heat. Check with a skewer instead of the clock. A halved recipe is done sooner.",
        "Strong flavours. When you go beyond double, start with about three quarters of the extra salt, chilli and spice, then taste. For big jumps in a cake, go easy on baking powder too.",
        "Eggs. For half an egg, beat one and use about 25 g, or 1 1/2 tablespoons if it is large.",
      ],
    },
    {
      heading: "Cups, grams and gas marks",
      paragraphs: [
        "When you switch to metric, dry goods such as flour, sugar, rice and butter turn into grams, using the weight of a level US cup. Milk, stock and other liquids turn into millilitres. An ingredient the page doesn't know stays a volume, because guessing its weight would do more harm. If the recipe already gives a weight in brackets, that weight is used.",
        "To look up one ingredient at a time, use the [cooking converter](/tools/cooking-converter). British recipes may give the oven heat as a gas mark, and the table shows what that means.",
      ],
      table: {
        caption: "Gas marks in Celsius and Fahrenheit",
        head: ["Gas mark", "°C", "Fan oven °C", "°F"],
        rows: OVEN.map(({ gas, c, f }) => [
          gas,
          String(c),
          String(c - 20),
          String(f),
        ]),
      },
    },
  ],
  useCases: [
    "Cooking a recipe for four when there are ten at the table.",
    "Halving a batch of cookies.",
    "Baking an American cake with a kitchen scale.",
    "Fitting a cake recipe to the pan you own.",
  ],
  faq: [
    {
      question: "How do I halve 3/4 cup?",
      answer:
        "Use 6 tablespoons, the same as 1/3 cup plus 2 teaspoons. For 1/3 cup, half is 2 tablespoons and 2 teaspoons.",
    },
    {
      question: "How do I convert a recipe for an 8 inch pan to a 9 inch pan?",
      answer:
        "Multiply everything by 1.27 if both are round, or both square. Choose Pan size and the page does it for the whole list.",
    },
    {
      question: "What is gas mark 4?",
      answer:
        "180 °C or 350 °F, the usual heat for cakes and biscuits. In a fan oven set about 160 °C.",
    },
    {
      question: "Why does it say 235 ml for a cup?",
      answer:
        "A US cup is 236.6 ml. Amounts over 50 are rounded to the nearest 5, as recipes do. If your recipe uses 250 ml cups, change the cup size.",
    },
    {
      question: "Why wasn't a line changed?",
      answer:
        "The amount has to come first. Write “2 cloves garlic” and not “garlic, 2 cloves”. Times and temperatures are left alone on purpose.",
    },
  ],
});
