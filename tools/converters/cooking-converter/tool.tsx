"use client";

import { useId, useState } from "react";

import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { formatNumber, readNumber } from "@/lib/money";

import { UnitConverter } from "../_kit/unit-converter";
import {
  cookingExtras,
  cookingUnits,
  CUSTOM_INGREDIENT,
  INGREDIENTS,
  type CupSize,
} from "./logic";

const CUP_OPTIONS = [
  { value: "us", label: "US, 237 ml" },
  { value: "metric", label: "Metric, 250 ml" },
] as const;

const GROUPS = [...new Set(INGREDIENTS.map(({ group }) => group))];
const DEFAULT = INGREDIENTS[0];

/** Cooking converter between cups, spoons and grams for a chosen ingredient and cup size. */
const CookingConverter = () => {
  const ingredientId = useId();
  const [ingredient, setIngredient] = useState(DEFAULT.id);
  const [cupSize, setCupSize] = useState<CupSize>("us");
  const [weight, setWeight] = useState("");

  const custom = readNumber(weight, { exclusiveMin: true });
  const known = INGREDIENTS.find(({ id }) => id === ingredient);
  // Until a weight is typed, water stands in so the page still has units to show.
  const water = INGREDIENTS.find(({ id }) => id === "water") ?? DEFAULT;
  const perCup = known?.gramsPerCup ?? custom.value ?? water.gramsPerCup;

  return (
    <UnitConverter
      units={cookingUnits(perCup, cupSize)}
      example={{ text: "1", from: "cup", to: "g" }}
      pairs={[
        ["cup", "g"],
        ["g", "cup"],
        ["tbsp", "g"],
        ["tsp", "g"],
        ["ml", "g"],
        ["oz", "g"],
      ]}
      hint="A number, a fraction such as 1 1/2, or a unit too, such as 200 g."
      extras={(grams) => cookingExtras(grams, perCup, cupSize)}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id={ingredientId}
          label="Ingredient"
          hint={
            known || custom.value
              ? `Taken as ${formatNumber(perCup, 0)} g in a US cup, measured level.`
              : "Using the weight of water until you type your own."
          }
        >
          <Select
            id={ingredientId}
            value={ingredient}
            onChange={(event) => setIngredient(event.target.value)}
            aria-describedby={`${ingredientId}-message`}
            className="h-10 w-full"
          >
            {GROUPS.map((group) => (
              <optgroup key={group} label={group}>
                {INGREDIENTS.filter((item) => item.group === group).map(
                  ({ id, name }) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ),
                )}
              </optgroup>
            ))}
            <option value={CUSTOM_INGREDIENT}>Something else</option>
          </Select>
        </Field>
        <div className="space-y-1.5">
          <p className="text-sm font-medium">Cup size</p>
          <SegmentedControl
            label="Cup size"
            options={CUP_OPTIONS}
            value={cupSize}
            onChange={setCupSize}
          />
        </div>
        {ingredient === CUSTOM_INGREDIENT && (
          <NumberField
            label="Weight of 1 US cup"
            suffix="g"
            value={weight}
            onChange={setWeight}
            error={custom.error}
            hint="Weigh one level cup, or work it out from the packet."
          />
        )}
      </div>
    </UnitConverter>
  );
};

export default CookingConverter;
