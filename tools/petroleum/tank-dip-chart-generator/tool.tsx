"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { downloadText } from "@/lib/download";
import { formatNumber } from "@/lib/money";
import { writeCsv } from "@/tools/data/_table/csv";
import { SheetOutput } from "@/tools/office/_kit/sheet-output";

import { dipFor, ENDS, litresAt, type Tank } from "../_kit/tank-shapes";
import { chartSheets } from "./chart-sheets";
import { buildChart } from "./logic";

const SHAPES = [
  { value: "lying", label: "Lying cylinder" },
  { value: "standing", label: "Standing cylinder" },
  { value: "box", label: "Box" },
] as const;

const STEPS = [
  { value: "1", label: "1 mm" },
  { value: "5", label: "5 mm" },
  { value: "10", label: "1 cm" },
  { value: "50", label: "5 cm" },
] as const;

const TITLE = "Dip chart, calculated";

/** Makes a printable dip chart from the dimensions of a tank. */
const TankDipChartGenerator = () => {
  const [shape, setShape] = useState<Tank["shape"]>("lying");
  const [ends, setEnds] = useState("flat");
  const [step, setStep] = useState("10");
  const { figure, clear } = useFigures({
    diameter: "210",
    length: "580",
    width: "150",
    height: "250",
    dip: "85",
    fill: "97",
  });
  const size = { exclusiveMin: true, max: 10_000 };
  const diameter = figure("diameter", size);
  const length = figure("length", size);
  const width = figure("width", size);
  const heightOf = figure("height", size);
  const dip = figure("dip", { max: 10_000 });
  const fill = figure("fill", { exclusiveMin: true, max: 100 });

  /** Puts the typed centimetres together as a tank with its height in m. */
  const readTank = (): { tank: Tank; height: number } | undefined => {
    if (shape === "lying")
      return diameter.number && length.number
        ? {
            tank: {
              shape,
              diameter: diameter.number / 100,
              length: length.number / 100,
              end: ENDS.find(({ value }) => value === ends)!.depth,
            },
            height: diameter.number / 100,
          }
        : undefined;
    if (!heightOf.number) return undefined;
    const height = heightOf.number / 100;
    if (shape === "standing")
      return diameter.number
        ? { tank: { shape, diameter: diameter.number / 100 }, height }
        : undefined;
    return length.number && width.number
      ? {
          tank: {
            shape,
            length: length.number / 100,
            width: width.number / 100,
          },
          height,
        }
      : undefined;
  };
  const found = readTank();
  const key = found && JSON.stringify([found, step]);
  const chart = useMemo(() => {
    if (!key) return [];
    const [{ tank, height }, mm] = JSON.parse(key) as [
      { tank: Tank; height: number },
      string,
    ];
    return buildChart(tank, height, Number(mm));
  }, [key]);
  const full = found && litresAt(found.tank, found.height);
  const isHigh = Boolean(
    found && dip.number !== undefined && dip.number / 100 > found.height + 1e-9,
  );
  const now =
    found && dip.number !== undefined && !isHigh
      ? litresAt(found.tank, dip.number / 100)
      : undefined;
  const limit = full && fill.number ? (full * fill.number) / 100 : undefined;
  const note =
    shape === "lying"
      ? `Lying, diameter ${diameter.number} cm, straight length ${length.number} cm, ends ${ENDS.find(({ value }) => value === ends)!.label.toLowerCase()}`
      : shape === "standing"
        ? `Standing, diameter ${diameter.number} cm, height ${heightOf.number} cm`
        : `Box, ${length.number} × ${width.number} cm, height ${heightOf.number} cm`;
  const sheets = useMemo(
    () => (chart.length ? chartSheets(chart, TITLE, note) : []),
    [chart, note],
  );

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <SelectField
                label="Shape"
                value={shape}
                onChange={(value) => setShape(value as Tank["shape"])}
                options={SHAPES}
              />
              <SelectField
                label="Lines for every"
                value={step}
                onChange={setStep}
                options={STEPS}
              />
              {shape !== "box" && (
                <NumberField
                  label="Inside diameter"
                  suffix="cm"
                  {...diameter.props}
                />
              )}
              {shape !== "standing" && (
                <NumberField
                  label={
                    shape === "lying" ? "Straight length, inside" : "Length"
                  }
                  suffix="cm"
                  hint={shape === "lying" ? "Without the ends" : undefined}
                  {...length.props}
                />
              )}
              {shape === "lying" && (
                <SelectField
                  label="Ends"
                  value={ends}
                  onChange={setEnds}
                  options={ENDS}
                />
              )}
              {shape === "box" && (
                <NumberField label="Width" suffix="cm" {...width.props} />
              )}
              {shape !== "lying" && (
                <NumberField label="Height" suffix="cm" {...heightOf.props} />
              )}
            </div>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Dip now (optional)"
                suffix="cm"
                {...dip.props}
                error={
                  dip.props.error ??
                  (isHigh ? "Higher than the tank" : undefined)
                }
              />
              <NumberField
                label="Fill up to"
                suffix="%"
                hint="Leaves room for the product to grow"
                {...fill.props}
              />
            </div>
            <FigureActions onClear={clear} />
          </>
        }
        results={
          full && chart.length ? (
            <>
              <ResultHero
                label={now === undefined ? "Full tank" : "In the tank now"}
                value={`${formatNumber(now ?? full, 0)} litres`}
                note={
                  now === undefined
                    ? undefined
                    : `${formatNumber((now / full) * 100, 1)}% of the full tank`
                }
              />
              <ResultRows
                rows={[
                  {
                    label: "Full tank",
                    value: `${formatNumber(full, 0)} litres`,
                  },
                  ...(limit
                    ? [
                        {
                          label: `Filled to ${formatNumber(fill.number!)}%`,
                          value: `${formatNumber(limit, 0)} litres`,
                        },
                        {
                          label: "Dip at that level",
                          value: `${formatNumber(dipFor(found.tank, found.height, limit) * 100, 1)} cm`,
                        },
                        ...(now === undefined
                          ? []
                          : [
                              {
                                label: "Room for a delivery",
                                value: `${formatNumber(Math.max(0, limit - now), 0)} litres`,
                                strong: true,
                              },
                            ]),
                      ]
                    : []),
                ]}
              />
              <p className="text-xs leading-relaxed text-muted">
                Calculated for a level tank with exact dimensions. It
                doesn&apos;t replace the certified chart that trade and tax
                rules ask for.
              </p>
              <Button
                variant="secondary"
                onClick={() =>
                  downloadText(
                    writeCsv(
                      [
                        ["Dip, cm", "Litres"],
                        ...chart.map((line) => [
                          (line.dip / 10).toFixed(1),
                          line.litres.toFixed(1),
                        ]),
                      ],
                      { bom: true },
                    ),
                    "dip-chart.csv",
                    "text/csv",
                  )
                }
              >
                <Download aria-hidden="true" />
                Chart as CSV
              </Button>
            </>
          ) : (
            <ResultEmpty>
              {found
                ? "Choose larger steps for a tank this high"
                : "Enter the inside dimensions"}
            </ResultEmpty>
          )
        }
      />
      {chart.length > 0 && (
        <>
          <FigureTable
            caption="Dip chart"
            head={["Dip, cm", "Litres", "Litres for the last step"]}
            rows={chart.map((line, index) => [
              (line.dip / 10).toFixed(1),
              formatNumber(line.litres, 0),
              index ? (line.litres - chart[index - 1].litres).toFixed(1) : "–",
            ])}
          />
          <SheetOutput
            sheets={sheets}
            names={sheets.map((_, index) => `Page ${index + 1}`)}
            alt={`Dip chart with ${chart.length} lines`}
            filename="dip-chart"
          />
        </>
      )}
    </div>
  );
};

export default TankDipChartGenerator;
