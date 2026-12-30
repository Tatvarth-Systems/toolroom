"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions, FigureTable } from "@/components/tool/figures";
import { Field } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { Textarea } from "@/components/ui/textarea";
import { formatNumber } from "@/lib/money";
import {
  landUnits,
  REGIONS,
} from "@/tools/converters/land-area-converter/logic";

import { PlaceInput } from "../_kit/place-input";
import type { Place } from "../_kit/places";
import { SavePlaces } from "../_kit/save-places";
import { ShapeDrawing, type DrawnShape } from "../_kit/shape-drawing";
import { usePlaces } from "../_kit/use-places";
import { crossesItself, measure, readCorners, sides } from "./logic";

const SOURCES = [
  { value: "typed", label: "Type the corners" },
  { value: "file", label: "Open a file" },
] as const;

const KINDS = [
  { value: "area", label: "Plot or area" },
  { value: "line", label: "Route or line" },
] as const;

const LENGTHS = [
  { value: "m", label: "Metres", factor: 1 },
  { value: "km", label: "Kilometres", factor: 1000 },
  { value: "ft", label: "Feet", factor: 0.3048 },
  { value: "mi", label: "Miles", factor: 1609.344 },
] as const;

/** Made-up corners on open farmland. */
const EXAMPLE = `21.05030, 78.90040
21.05270, 78.90080
21.05240, 78.90400
21.05010, 78.90350`;

/** Measures the length of routes and the area of plots, from typed corners or a map file. */
const KmlDistanceAndAreaCalculator = () => {
  const id = useId();
  const file = usePlaces();
  const [source, setSource] = useState<"typed" | "file">("typed");
  const [kind, setKind] = useState<"area" | "line">("area");
  const [typed, setTyped] = useState(EXAMPLE);
  const [lengthUnit, setLengthUnit] = useState("m");
  const [areaUnit, setAreaUnit] = useState("acre");
  const [region, setRegion] = useState("none");
  const text = useDeferredValue(typed);

  const { corners, errors } = useMemo(() => readCorners(text), [text]);
  const places = useMemo((): Place[] => {
    if (source === "file") return file.places;
    return corners.length >= (kind === "area" ? 3 : 2)
      ? [
          {
            name: kind === "area" ? "Plot" : "Route",
            description: "",
            kind,
            parts: [corners],
            data: {},
          },
        ]
      : [];
  }, [source, file.places, corners, kind]);
  const measured = useMemo(() => measure(places), [places]);
  const crossed = useMemo(
    () =>
      places.filter(
        (place) => place.kind === "area" && crossesItself(place.parts[0]),
      ),
    [places],
  );
  const shapes = useMemo(
    (): DrawnShape[] => [
      ...places.map((place) => ({
        kind: place.kind,
        parts: place.parts,
        label: place.name,
        strong: true,
      })),
      ...(source === "typed" && corners.length <= 24
        ? corners.map((corner, index) => ({
            kind: "point" as const,
            parts: [[corner]],
            label: String(index + 1),
          }))
        : []),
    ],
    [places, corners, source],
  );

  const units = landUnits(region);
  const area = units.find((unit) => unit.id === areaUnit) ?? units[0];
  const length = LENGTHS.find(({ value }) => value === lengthUnit)!;
  /** Writes metres in the chosen unit. */
  const writeLength = (metres: number): string =>
    `${formatNumber(metres / length.factor, length.factor >= 1000 ? 3 : 1)} ${length.value}`;
  /** Writes square metres in a unit. */
  const writeArea = (squareMetres: number, unit = area): string => {
    const value = squareMetres / unit.factor;
    return `${formatNumber(value, value >= 1000 ? 0 : value >= 10 ? 2 : 4)} ${unit.symbol}`;
  };
  const areas = measured.filter((item) => item.area !== undefined);
  const lines = measured.filter(({ kind: one }) => one === "line");
  const totalArea = areas.reduce((sum, item) => sum + (item.area ?? 0), 0);
  const totalLength = lines.reduce((sum, item) => sum + item.length, 0);
  const points = places.length - measured.length;
  const checks: Check[] = [
    ...crossed.slice(0, 3).map(({ name }) => ({
      level: "missing" as const,
      text: `The outline of ${name || "an area"} crosses itself, so its area is wrong. Put the corners in the order in which you would walk around it.`,
    })),
    ...(points
      ? [
          {
            level: "advice" as const,
            text: `${formatNumber(points)} ${points === 1 ? "point has" : "points have"} no length or area.`,
          },
        ]
      : []),
  ];
  const rows = [
    [
      "Name",
      "Type",
      "Corners",
      "Length or perimeter (m)",
      "Area (sq m)",
      "Area (ha)",
      "Area (acre)",
    ],
    ...measured.map((item) => [
      item.name,
      item.kind === "area" ? "Area" : "Line",
      String(item.corners),
      item.length.toFixed(2),
      item.area === undefined ? "" : item.area.toFixed(2),
      item.area === undefined ? "" : (item.area / 10_000).toFixed(4),
      item.area === undefined ? "" : (item.area / 4046.8564224).toFixed(4),
    ]),
  ];

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <SegmentedControl
              label="Where the corners come from"
              options={SOURCES}
              value={source}
              onChange={setSource}
            />
            {source === "typed" ? (
              <>
                <SegmentedControl
                  label="What to measure"
                  options={KINDS}
                  value={kind}
                  onChange={setKind}
                />
                <Field
                  id={id}
                  label="Corners in order"
                  hint="One on each line, as latitude and longitude in any form, or as UTM"
                  error={
                    errors.length
                      ? `Line ${errors[0].line}: ${errors[0].message}.${errors.length > 1 ? ` ${errors.length - 1} more.` : ""}`
                      : undefined
                  }
                >
                  <Textarea
                    id={id}
                    value={typed}
                    onChange={(event) => setTyped(event.target.value)}
                    placeholder="21.05030, 78.90040"
                    spellCheck={false}
                    autoCapitalize="off"
                    aria-invalid={errors.length > 0}
                    aria-describedby={`${id}-message`}
                    className="font-mono text-[13px]"
                  />
                </Field>
              </>
            ) : (
              <PlaceInput state={file} />
            )}
            <div className="grid items-start gap-3 sm:grid-cols-3">
              <SelectField
                label="Length in"
                value={lengthUnit}
                onChange={setLengthUnit}
                options={LENGTHS}
              />
              <SelectField
                label="Area in"
                value={area.id}
                onChange={setAreaUnit}
                options={units.map((unit) => ({
                  value: unit.id,
                  label: unit.name,
                }))}
              />
              <SelectField
                label="Bigha as used in"
                value={region}
                onChange={setRegion}
                options={[
                  { value: "none", label: "Not needed" },
                  ...REGIONS.map(({ id: value, name }) => ({
                    value,
                    label: name,
                  })),
                ]}
              />
            </div>
            {source === "typed" && (
              <FigureActions onClear={() => setTyped("")} />
            )}
          </>
        }
        results={
          measured.length ? (
            <>
              {areas.length > 0 && (
                <ResultHero
                  label={
                    areas.length > 1
                      ? `Area of ${formatNumber(areas.length)} plots`
                      : "Area"
                  }
                  value={writeArea(totalArea)}
                  tone={crossed.length ? "bad" : "default"}
                  note={
                    areas.length === 1
                      ? `${writeLength(areas[0].length)} around`
                      : undefined
                  }
                />
              )}
              {lines.length > 0 && (
                <ResultHero
                  label={
                    lines.length > 1
                      ? `Length of ${formatNumber(lines.length)} lines`
                      : "Length"
                  }
                  value={writeLength(totalLength)}
                />
              )}
              <CheckList checks={checks} />
              {areas.length > 0 && (
                <ResultRows
                  rows={units
                    .filter(
                      ({ id: unit }) =>
                        unit !== area.id &&
                        [
                          "sqm",
                          "sqft",
                          "acre",
                          "hectare",
                          "guntha",
                          "bigha",
                        ].includes(unit),
                    )
                    .map((unit) => ({
                      label: unit.plural,
                      value: writeArea(totalArea, unit),
                    }))}
                />
              )}
              <SavePlaces
                places={places}
                rows={rows}
                name="measurements"
                formats={
                  source === "typed" ? ["kml", "csv", "xlsx"] : ["csv", "xlsx"]
                }
              />
            </>
          ) : (
            <ResultEmpty>
              {source === "file"
                ? file.places.length
                  ? "The file holds only points. Use the KML converter to join them into a line."
                  : "Open a file with a route or a plot"
                : kind === "area"
                  ? "Enter at least three corners"
                  : "Enter at least two points"}
            </ResultEmpty>
          )
        }
      />
      {shapes.length > 0 && (
        <ShapeDrawing
          shapes={shapes}
          label={`Drawing of ${places.length} measured shapes`}
        />
      )}
      {measured.length > 1 && (
        <FigureTable
          caption="Each shape"
          head={["Name", "Corners", "Length or perimeter", "Area"]}
          rows={measured
            .slice(0, 500)
            .map((item) => [
              item.name || "Without a name",
              formatNumber(item.corners),
              writeLength(item.length),
              item.area === undefined ? "" : writeArea(item.area),
            ])}
          note={
            measured.length > 500
              ? "The first 500 are shown. The files hold all of them."
              : undefined
          }
        />
      )}
      {source === "typed" && places.length > 0 && corners.length <= 200 && (
        <FigureTable
          caption="Each side"
          head={["From corner", "To corner", "Length"]}
          rows={sides(corners, kind === "area").map(({ from, to, metres }) => [
            String(from),
            String(to),
            writeLength(metres),
          ])}
        />
      )}
    </div>
  );
};

export default KmlDistanceAndAreaCalculator;
