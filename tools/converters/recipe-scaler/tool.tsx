"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
} from "@/components/tool/calculator";
import { FigureTable, useFigures } from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatNumber } from "@/lib/money";

import type { CupSize } from "../cooking-converter/logic";
import {
  OVEN,
  ovenSetting,
  panArea,
  scaleRecipe,
  type OvenScale,
  type PanShape,
  type RecipeUnits,
} from "./logic";

const WAYS = [
  { value: "servings", label: "Servings" },
  { value: "tin", label: "Pan size" },
  { value: "times", label: "Times" },
] as const;

const UNITS = [
  { value: "same", label: "As written" },
  { value: "metric", label: "Metric (g, ml)" },
  { value: "us", label: "US cups and spoons" },
];

const CUPS = [
  { value: "us", label: "US, 237 ml" },
  { value: "metric", label: "Metric, 250 ml" },
];

const SHAPES = [
  { value: "round", label: "Round" },
  { value: "square", label: "Square" },
  { value: "rectangle", label: "Rectangle" },
];

const SCALES = [
  { value: "f", label: "°F" },
  { value: "c", label: "°C" },
  { value: "gas", label: "Gas mark" },
];

const EXAMPLE = `2 1/4 cups all-purpose flour
1 tsp baking soda
1 tsp salt
1 cup butter, softened
3/4 cup sugar
3/4 cup brown sugar
1 tsp vanilla extract
2 large eggs
2 cups chocolate chips`;

/** Oven settings side by side, for one temperature. */
const OvenHelp = () => {
  const [scale, setScale] = useState<OvenScale>("f");
  const [gas, setGas] = useState("4");
  const { figure } = useFigures({ f: "350", c: "180" });
  const heat = figure(scale === "c" ? "c" : "f", { max: 700 });
  const setting =
    scale === "gas"
      ? OVEN.find((item) => item.gas === gas)
      : heat.number === undefined
        ? undefined
        : ovenSetting(heat.number, scale);

  return (
    <section
      aria-label="Oven temperature"
      className="space-y-4 rounded-card border border-border bg-surface p-4"
    >
      <h2 className="font-sans text-sm font-semibold tracking-normal">
        Oven temperature
      </h2>
      <div className="grid grid-cols-2 gap-4">
        <SelectField
          label="The recipe gives"
          options={SCALES}
          value={scale}
          onChange={(next) => setScale(next as OvenScale)}
        />
        {scale === "gas" ? (
          <SelectField
            label="Mark"
            options={OVEN.map((item) => ({ value: item.gas, label: item.gas }))}
            value={gas}
            onChange={setGas}
          />
        ) : (
          <NumberField
            label="Temperature"
            suffix={scale === "c" ? "°C" : "°F"}
            {...heat.props}
          />
        )}
      </div>
      <p role="status" className="text-sm">
        {setting
          ? `Set ${setting.c} °C, ${setting.f} °F or gas mark ${setting.gas}. In a fan oven, about ${setting.c - 20} °C.`
          : "Enter a temperature between 225 and 475 °F, or 110 and 240 °C."}
      </p>
    </section>
  );
};

/** Scales a pasted ingredient list by servings, tin or factor, and changes its units. */
const RecipeScaler = () => {
  const [recipe, setRecipe] = useState(EXAMPLE);
  const [way, setWay] = useState<(typeof WAYS)[number]["value"]>("servings");
  const [units, setUnits] = useState<RecipeUnits>("same");
  const [cups, setCups] = useState<CupSize>("us");
  const [shapes, setShapes] = useState<{ from: PanShape; to: PanShape }>({
    from: "round",
    to: "round",
  });
  const { figure } = useFigures({
    from: "24",
    to: "36",
    times: "2",
    fromWidth: "8",
    fromLength: "12",
    toWidth: "9",
    toLength: "13",
  });
  const RULES = { exclusiveMin: true, max: 1000 };
  const from = figure("from", RULES);
  const to = figure("to", RULES);
  const times = figure("times", { exclusiveMin: true, max: 100 });
  const tins = {
    from: {
      width: figure("fromWidth", RULES),
      length: figure("fromLength", RULES),
    },
    to: { width: figure("toWidth", RULES), length: figure("toLength", RULES) },
  };

  /** Area of a tin once the sizes it needs are filled in. */
  const area = (side: "from" | "to"): number | undefined => {
    const { width, length } = tins[side];
    const shape = shapes[side];
    if (width.number === undefined) return undefined;
    if (shape === "rectangle" && length.number === undefined) return undefined;
    return panArea({ shape, width: width.number, length: length.number ?? 0 });
  };
  const areas = { from: area("from"), to: area("to") };
  const factor =
    way === "times"
      ? times.number
      : way === "servings"
        ? from.number && to.number && to.number / from.number
        : areas.from && areas.to && areas.to / areas.from;

  const lines =
    factor && recipe.trim() ? scaleRecipe(recipe, factor, units, cups) : [];
  const text = lines.map((line) => line.text).join("\n");
  const kept = lines.filter((line) => !line.changed && line.text.trim()).length;

  return (
    <CalculatorLayout
      inputs={
        <>
          <TextField
            label="Ingredients"
            hint="One on each line, with the amount first"
            rows={10}
            maxLength={10_000}
            value={recipe}
            onChange={setRecipe}
          />
          <SegmentedControl
            label="Scale by"
            options={WAYS}
            value={way}
            onChange={setWay}
          />
          {way === "servings" && (
            <div className="grid grid-cols-2 gap-4">
              <NumberField label="Recipe makes" {...from.props} />
              <NumberField label="You want" {...to.props} />
            </div>
          )}
          {way === "times" && (
            <NumberField
              label="Multiply by"
              hint="0.5 halves the recipe, 2 doubles it"
              {...times.props}
            />
          )}
          {way === "tin" && (
            <div className="grid gap-4 sm:grid-cols-2">
              {(["from", "to"] as const).map((side) => (
                <div
                  key={side}
                  role="group"
                  aria-label={side === "from" ? "Recipe's pan" : "Your pan"}
                  className="space-y-3 rounded-card border border-border bg-surface-muted/40 p-3"
                >
                  <SelectField
                    label={side === "from" ? "Recipe's pan" : "Your pan"}
                    options={SHAPES}
                    value={shapes[side]}
                    onChange={(shape) =>
                      setShapes((current) => ({
                        ...current,
                        [side]: shape as PanShape,
                      }))
                    }
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <NumberField
                      label={shapes[side] === "round" ? "Across" : "Width"}
                      {...tins[side].width.props}
                    />
                    {shapes[side] === "rectangle" && (
                      <NumberField
                        label="Length"
                        {...tins[side].length.props}
                      />
                    )}
                  </div>
                </div>
              ))}
              <p className="text-sm text-muted sm:col-span-2">
                Use inches or centimetres, the same for both. The depth of the
                batter stays as it was.
              </p>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Write amounts in"
              options={UNITS}
              value={units}
              onChange={(next) => setUnits(next as RecipeUnits)}
            />
            <SelectField
              label="Cup size"
              options={CUPS}
              value={cups}
              onChange={(next) => setCups(next as CupSize)}
            />
          </div>
        </>
      }
      results={
        <>
          {factor && text ? (
            <>
              <ResultHero
                label="Recipe multiplied by"
                value={`× ${formatNumber(factor)}`}
                note={
                  kept > 0 &&
                  `${kept} line${kept === 1 ? "" : "s"} without an amount left as typed`
                }
              />
              <section
                aria-label="Scaled ingredients"
                className="rounded-card border border-border bg-surface p-4"
              >
                <ul className="space-y-1.5 text-sm">
                  {lines.map((line, index) => (
                    <li key={index} className="min-h-3 break-words">
                      {line.text}
                    </li>
                  ))}
                </ul>
              </section>
              <CopyButton value={text} label="Copy ingredients" />
            </>
          ) : (
            <ResultEmpty>Add ingredients and how much you want</ResultEmpty>
          )}
          <OvenHelp />
        </>
      }
      working={
        <FigureTable
          caption="Oven settings"
          head={["Gas mark", "°C", "Fan °C", "°F"]}
          rows={OVEN.map(({ gas, c, f }) => [
            gas,
            String(c),
            String(c - 20),
            String(f),
          ])}
        />
      }
    />
  );
};

export default RecipeScaler;
