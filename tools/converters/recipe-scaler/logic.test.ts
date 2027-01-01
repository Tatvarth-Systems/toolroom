import { describe, expect, it } from "vitest";

import {
  findIngredient,
  ovenSetting,
  panArea,
  readAmount,
  scaleLine,
  scaleRecipe,
  withFraction,
  type RecipeUnits,
} from "./logic";

/** Scales a line and gives its text. */
const line = (text: string, factor: number, units: RecipeUnits = "same") =>
  scaleLine(text, factor, units).text;

describe("reading amounts", () => {
  it("reads fractions, decimals and thousands", () => {
    expect(
      ["1 1/2", "1½", "½", "0.5", "0,5", "1,000", "3/4"].map(readAmount),
    ).toEqual([1.5, 1.5, 0.5, 0.5, 0.5, 1000, 0.75]);
  });
  it("writes kitchen fractions and never nothing", () => {
    expect([1.5, 0.66, 2.99, 0.05].map(withFraction)).toEqual([
      "1 1/2",
      "2/3",
      "3",
      "1/4",
    ]);
  });
});

describe("scaling", () => {
  it("keeps the recipe's own units", () => {
    expect(line("2 1/4 cups all-purpose flour", 2)).toBe(
      "4 1/2 cups all-purpose flour",
    );
    expect(line("1 tsp vanilla", 3)).toBe("1 tbsp vanilla");
    expect(line("250g plain flour", 1.5)).toBe("375 g plain flour");
    expect(line("- 2 large eggs", 1.5)).toBe("- 3 large eggs");
    expect(line("2-3 cloves garlic", 2)).toBe("4 to 6 cloves garlic");
    expect(line("1 lb ground beef", 1.5)).toBe("1 lb 8 oz ground beef");
    expect(line("600 ml stock", 2)).toBe("1.2 litres stock");
    expect(line("1 stick butter", 2)).toBe("2 sticks butter");
    expect(line("1 (14 oz) can tomatoes", 2)).toBe("2 (14 oz) can tomatoes");
  });
  it("leaves headings, pinches, times and heat alone", () => {
    const recipe = "For the cake:\n\npinch of salt\n350°F oven\n20 minutes";
    expect(
      scaleRecipe(recipe, 2, "same", "us")
        .map(({ text }) => text)
        .join("\n"),
    ).toBe(recipe);
  });
  it("does not mistake a word for a unit", () => {
    expect(line("2 lemons", 2)).toBe("4 lemons");
    expect(line("3 garlic cloves", 2)).toBe("6 garlic cloves");
  });
});

describe("amounts in two parts", () => {
  it.each([
    ["1-1/2 cups sugar", 2, "3 cups sugar"],
    ["1-½ cups sugar", 2, "3 cups sugar"],
    ["1 cup + 2 tbsp flour", 2, "2 1/4 cups flour"],
    ["1 cup plus 2 tablespoons flour", 2, "2 1/4 cups flour"],
    ["1 lb 2 oz beef", 2, "2 lb 4 oz beef"],
    ["1 lb 2 oz beef", 0.5, "9 oz beef"],
    ["500g/1lb 2oz flour", 2, "1 kg / 2 lb 4 oz flour"],
    ["1 stick + 1 tbsp butter", 2, "2 sticks + 2 tbsp butter"],
    ["1/2-3/4 cup milk", 2, "1 cup to 1 1/2 cups milk"],
    ["2 x 400g tins tomatoes", 2, "4 x 400g tins tomatoes"],
    ["1/4 tsp salt", 0.5, "1/8 tsp salt"],
    ["1/8 tsp salt", 0.25, "a pinch of salt"],
  ])("scales %s by %d", (text, factor, wanted) =>
    expect(line(text, factor)).toBe(wanted),
  );
  it.each(["350 F oven", "180C oven", "9x13 inch pan", "9-inch round tin"])(
    "leaves %s alone",
    (text) => expect(scaleLine(text, 2)).toEqual({ text, changed: false }),
  );
  it("keeps foods it can't weigh as volumes", () => {
    expect(findIngredient("cooked rice")).toBeUndefined();
    expect(findIngredient("cooked brown rice")).toBeUndefined();
    expect(findIngredient("coconut sugar")).toBeUndefined();
    expect(findIngredient("uncooked rice")?.id).toBe("rice");
  });
});

describe("changing units", () => {
  it("weighs dry goods and measures liquids", () => {
    expect(line("2 cups all-purpose flour", 1, "metric")).toBe(
      "240 g all-purpose flour",
    );
    expect(line("1 cup milk", 1, "metric")).toBe("235 ml milk");
    expect(line("1 tsp baking soda", 1, "metric")).toBe("1 tsp baking soda");
    expect(line("8 oz cream cheese", 1, "metric")).toBe("225 g cream cheese");
    expect(line("1 cup chopped parsley", 1, "metric")).toBe(
      "235 ml chopped parsley",
    );
  });
  it("turns grams into cups only when the weight of a cup is known", () => {
    expect(line("200 g sugar", 1, "us")).toMatch(/^1 cup/);
    expect(line("500 g chicken", 1, "us")).toBe("1 lb 1 3/4 oz chicken");
  });
  it("trusts the author's own weight in brackets", () => {
    expect(line("1 cup (125 g) flour", 2, "metric")).toBe("250 g flour");
    expect(line("1 cup (125 g) flour", 2)).toBe("2 cups (250 g) flour");
  });
  it("tells similar ingredients apart", () => {
    expect(findIngredient("peanut butter")).toBeUndefined();
    expect(findIngredient("buttermilk")).toBeUndefined();
    expect(findIngredient("packed brown sugar")?.id).toBe("brown-sugar");
    expect(findIngredient("almond flour")?.id).toBe("almond-flour");
    expect(findIngredient("unsalted butter")?.id).toBe("butter");
  });
});

describe("tins and ovens", () => {
  it("compares tins by area", () => {
    expect(
      panArea({ shape: "round", width: 9, length: 0 }) /
        panArea({ shape: "round", width: 8, length: 0 }),
    ).toBeCloseTo(1.266, 3);
    expect(panArea({ shape: "rectangle", width: 9, length: 13 })).toBe(117);
  });
  it("finds the oven setting", () => {
    expect(ovenSetting(350, "f")).toMatchObject({ gas: "4", c: 180 });
    expect(ovenSetting(200, "c")).toMatchObject({ gas: "6", f: 400 });
    expect(ovenSetting(600, "f")).toBeUndefined();
  });
});
