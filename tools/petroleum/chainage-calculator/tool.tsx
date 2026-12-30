"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Textarea } from "@/components/ui/textarea";
import { formatNumber, readNumber } from "@/lib/money";
import { DataGrid } from "@/tools/data/_table/data-grid";

import { writeDecimal, writeDms } from "../_kit/coordinates";
import { MapLink } from "../_kit/map-link";
import { SavePlaces } from "../_kit/save-places";
import { ShapeDrawing, type DrawnShape } from "../_kit/shape-drawing";
import {
  chainageList,
  evenMarks,
  isImpossible,
  placeList,
  readMarkers,
  readStretches,
  sideText,
  spotPlaces,
  spotRows,
  writeChainage,
  type LineError,
} from "./logic";

const MODES = [
  { value: "place", label: "Chainage to position" },
  { value: "chainage", label: "Position to chainage" },
  { value: "marks", label: "Even marks" },
] as const;

type Mode = (typeof MODES)[number]["value"];

/** Made-up markers on open farmland. */
const EXAMPLE = {
  markers: `142.000, 21.05000, 78.90000
143.000, 21.05700, 78.90600
144.000, 21.06480, 78.91060
145.000, 21.07280, 78.91480`,
  chainages: "142.350",
  positions: "21.06120, 78.90790",
  step: "100",
};

/** Joins the mistakes of a list into one line. */
const errorLine = (errors: readonly LineError[]): string | undefined =>
  errors.length
    ? errors
        .slice(0, 3)
        .map(({ line, message }) =>
          line ? `Line ${line}: ${message}.` : `${message}.`,
        )
        .join(" ") + (errors.length > 3 ? ` ${errors.length - 3} more.` : "")
    : undefined;

/** A labelled box for a list, one entry on each line. */
const ListField = ({
  label,
  value,
  onChange,
  hint,
  errors,
  placeholder,
  rows,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint: string;
  errors: readonly LineError[];
  placeholder: string;
  rows: number;
}) => {
  const id = useId();
  const error = errorLine(errors);
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <Textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        spellCheck={false}
        autoCapitalize="off"
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-message`}
        className="min-h-0 font-mono text-[13px]"
      />
    </Field>
  );
};

/** Chainage calculator: turns chainage into latitude and longitude and back, from known markers. */
const ChainageCalculator = () => {
  const [mode, setMode] = useState<Mode>("place");
  const [typed, setTyped] = useState(EXAMPLE);
  const {
    markers: markerText,
    chainages,
    positions,
    step,
  } = useDeferredValue(typed);
  /** Changes one of the boxes. */
  const change = (key: keyof typeof EXAMPLE) => (value: string) =>
    setTyped((current) => ({ ...current, [key]: value }));

  const { markers, errors: markerErrors } = useMemo(
    () => readMarkers(markerText),
    [markerText],
  );
  const stretches = useMemo(() => readStretches(markers), [markers]);
  const { value: metres, error: stepError } = readNumber(step, {
    min: 1,
    max: 100_000,
  });
  const { spots, errors } = useMemo(
    () =>
      mode === "place"
        ? placeList(chainages, stretches)
        : mode === "chainage"
          ? chainageList(positions, stretches)
          : metres && !stepError
            ? evenMarks(metres, stretches)
            : { spots: [], errors: [] },
    [mode, chainages, positions, metres, stepError, stretches],
  );
  const places = useMemo(() => spotPlaces(spots), [spots]);
  const rows = useMemo(() => spotRows(spots), [spots]);
  const shapes = useMemo((): DrawnShape[] => {
    const line = markers.map(({ position }) => position);
    return [
      ...(line.length > 1 ? [{ kind: "line" as const, parts: [line] }] : []),
      ...markers.map(({ km, position }) => ({
        kind: "point" as const,
        parts: [[position]],
        label: writeChainage(km),
      })),
      ...spots.map(({ km, position }) => ({
        kind: "point" as const,
        parts: [[position]],
        label: mode === "marks" ? undefined : writeChainage(km),
        strong: true,
      })),
    ];
  }, [markers, spots, mode]);

  const single = spots.length === 1 ? spots[0] : undefined;
  const wrong = stretches.filter(isImpossible);
  const used = new Set(spots.map(({ stretch }) => stretch));
  const bent = [...used].filter(
    (stretch) => stretch.bend > 100 && !isImpossible(stretch),
  );
  const checks: Check[] = [
    ...wrong.slice(0, 5).map(({ from, to, along, straight }) => ({
      level: "missing" as const,
      text: `Markers ${writeChainage(from.km)} and ${writeChainage(to.km)} are ${formatNumber(straight, 0)} m apart on the ground, but only ${formatNumber(along, 0)} m by chainage. One of them is wrong.`,
    })),
    ...bent.slice(0, 5).map(({ from, to, bend }) => ({
      level: "advice" as const,
      text: `The line bends between ${writeChainage(from.km)} and ${writeChainage(to.km)}. It can be up to ${formatNumber(bend, 0)} m away from the straight way. Add a marker in between for a better result.`,
    })),
    ...(spots.length && !wrong.length && !bent.length
      ? [
          {
            level: "good" as const,
            text: "The distances between your markers fit their chainage.",
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <SegmentedControl
              label="What to find"
              options={MODES}
              value={mode}
              onChange={setMode}
              className="flex-wrap"
            />
            <ListField
              label="Markers you know"
              value={typed.markers}
              onChange={change("markers")}
              hint="One on each line: chainage in km, latitude, longitude. Two are enough; use the nearest on each side. No line or site name is needed."
              errors={markerErrors}
              placeholder={"142.000, 21.05000, 78.90000"}
              rows={5}
            />
            {mode === "place" && (
              <ListField
                label="Chainage to find"
                value={typed.chainages}
                onChange={change("chainages")}
                hint="One on each line, such as 142.350 or 142+350"
                errors={stretches.length ? errors : []}
                placeholder="142.350"
                rows={3}
              />
            )}
            {mode === "chainage" && (
              <ListField
                label="Positions to find"
                value={typed.positions}
                onChange={change("positions")}
                hint="One on each line, in degrees, degrees and minutes, or UTM"
                errors={errors}
                placeholder="21.06120, 78.90790"
                rows={3}
              />
            )}
            {mode === "marks" && (
              <NumberField
                label="A mark every"
                value={typed.step}
                onChange={change("step")}
                suffix="m"
                error={stepError ?? errorLine(errors)}
                hint="From the first marker to the last, on round chainages"
                className="max-w-xs"
              />
            )}
            <FigureActions
              onClear={() =>
                setTyped({
                  markers: "",
                  chainages: "",
                  positions: "",
                  step: "",
                })
              }
            />
          </>
        }
        results={
          !spots.length ? (
            <ResultEmpty>
              {markers.length < 2
                ? "Enter at least two markers"
                : mode === "chainage"
                  ? "Enter a position"
                  : mode === "marks"
                    ? "Enter the distance between marks"
                    : "Enter a chainage between your markers"}
            </ResultEmpty>
          ) : (
            <>
              {single ? (
                <>
                  <ResultHero
                    label={
                      single.away === undefined
                        ? `Position of km ${writeChainage(single.km)}`
                        : "Chainage"
                    }
                    value={
                      single.away === undefined
                        ? writeDecimal(single.position)
                        : `km ${writeChainage(single.km)}`
                    }
                    note={
                      single.away === undefined
                        ? writeDms(single.position)
                        : `${sideText(single)}${single.away < 0.5 ? "" : " of the line, looking towards higher chainage"}`
                    }
                  />
                  <CopyButton
                    value={
                      single.away === undefined
                        ? writeDecimal(single.position)
                        : writeChainage(single.km)
                    }
                    label={
                      single.away === undefined
                        ? "Copy position"
                        : "Copy chainage"
                    }
                  />
                  <ResultRows
                    rows={[
                      {
                        label: "Between markers",
                        value: `${writeChainage(single.stretch.from.km)} and ${writeChainage(single.stretch.to.km)}`,
                      },
                      ...(isImpossible(single.stretch)
                        ? []
                        : [
                            {
                              label: "Line may bend by up to",
                              value: `${formatNumber(single.stretch.bend, 0)} m`,
                            },
                          ]),
                    ]}
                  />
                  <MapLink position={single.position} />
                </>
              ) : (
                <ResultHero
                  label={mode === "marks" ? "Marks made" : "Points found"}
                  value={formatNumber(spots.length)}
                  note="All of them are in the table and in the files below."
                />
              )}
              <CheckList checks={checks} />
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  Save for Google Earth or Excel
                </p>
                <SavePlaces
                  places={places}
                  rows={rows}
                  name="chainage-points"
                  formats={["kml", "gpx", "csv", "xlsx"]}
                />
              </div>
            </>
          )
        }
        working={
          single &&
          single.away === undefined && (
            <Working
              steps={[
                {
                  label: "Share of the way between the two markers",
                  sum: `(${writeChainage(single.km)} − ${writeChainage(single.stretch.from.km)}) ÷ (${writeChainage(single.stretch.to.km)} − ${writeChainage(single.stretch.from.km)})`,
                  result: formatNumber(
                    (single.km - single.stretch.from.km) /
                      (single.stretch.to.km - single.stretch.from.km),
                    4,
                  ),
                },
                {
                  label: "Straight distance between the markers",
                  sum: "measured on the WGS 84 ellipsoid",
                  result: `${formatNumber(single.stretch.straight, 1)} m`,
                },
                ...(single.stretch.bend > 0
                  ? [
                      {
                        label: "Most that the line can bend away",
                        sum: `√(${formatNumber(single.stretch.along, 0)}² − ${formatNumber(single.stretch.straight, 1)}²) ÷ 2`,
                        result: `${formatNumber(single.stretch.bend, 0)} m`,
                      },
                    ]
                  : []),
              ]}
            />
          )
        }
      />
      {shapes.length > 0 && (
        <ShapeDrawing
          shapes={shapes}
          label={`Drawing of ${markers.length} markers and ${spots.length} results`}
        />
      )}
      {spots.length > 1 && (
        <DataGrid
          headers={rows[0]}
          rows={rows.slice(1)}
          height={320}
          caption="Results"
        />
      )}
    </div>
  );
};

export default ChainageCalculator;
