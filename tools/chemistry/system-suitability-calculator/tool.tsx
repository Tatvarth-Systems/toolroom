"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber } from "@/lib/money";

import { formatFigures, formatFixed } from "../_kit/amounts";
import { AreaField, readAreas } from "../_kit/area-field";
import { spreadOf } from "../_kit/statistics";
import {
  permittedRsd,
  platesOf,
  resolutionOf,
  retentionOf,
  tailingOf,
  type WidthAt,
} from "./logic";

const WIDTHS = [
  { value: "half", label: "Widths at half height" },
  { value: "base", label: "Widths at the baseline" },
] as const;

const SystemSuitabilityCalculator = () => {
  const [at, setAt] = useState<WidthAt>("half");
  const [text, setText] = useState("2953606 2921057 2920293 2936718 2928947");
  const { figure, clear } = useFigures(
    {
      time: "6.42",
      width: "0.14",
      otherTime: "5.61",
      otherWidth: "0.13",
      low: "0.27",
      front: "0.12",
      holdUp: "1.2",
      rsdLimit: "2.0",
      upper: "",
      plateLimit: "2000",
      tailingLimit: "2.0",
      resolutionLimit: "2.0",
    },
    {
      rsdLimit: "2.0",
      plateLimit: "2000",
      tailingLimit: "2.0",
      resolutionLimit: "2.0",
    },
  );
  const positive = { exclusiveMin: true };
  const time = figure("time", positive);
  const width = figure("width", positive);
  const otherTime = figure("otherTime", positive);
  const otherWidth = figure("otherWidth", positive);
  const low = figure("low", positive);
  const front = figure("front", positive);
  const holdUp = figure("holdUp", positive);
  const rsdLimit = figure("rsdLimit", positive);
  const upper = figure("upper", { min: 100, max: 120 });
  const plateLimit = figure("plateLimit", positive);
  const tailingLimit = figure("tailingLimit", positive);
  const resolutionLimit = figure("resolutionLimit", positive);

  const { areas, error } = readAreas(text);
  const spread = spreadOf(areas);
  const peak =
    time.number && width.number
      ? { time: time.number, width: width.number }
      : undefined;
  const other =
    otherTime.number && otherWidth.number
      ? { time: otherTime.number, width: otherWidth.number }
      : undefined;
  const plates = peak && platesOf(peak, at);
  const resolution = peak && other && resolutionOf(other, peak, at);
  const isFrontWrong = Boolean(
    low.number && front.number && front.number >= low.number,
  );
  const tailing =
    low.number && front.number && !isFrontWrong
      ? tailingOf(low.number, front.number)
      : undefined;
  const isLate = Boolean(
    time.number && holdUp.number && holdUp.number >= time.number,
  );
  const retention =
    time.number && holdUp.number && !isLate
      ? retentionOf(time.number, holdUp.number)
      : undefined;
  const otherRetention =
    otherTime.number && holdUp.number && otherTime.number > holdUp.number
      ? retentionOf(otherTime.number, holdUp.number)
      : undefined;
  const selectivity =
    retention && otherRetention
      ? Math.max(retention, otherRetention) /
        Math.min(retention, otherRetention)
      : undefined;
  const permitted =
    upper.number && spread
      ? permittedRsd(upper.number, spread.count)
      : undefined;

  const tests = [
    {
      name: "RSD of the areas",
      value: spread?.relative,
      limit: rsdLimit.number,
      isMost: true,
      unit: "%",
      decimals: 2,
    },
    {
      name: "Plate number",
      value: plates,
      limit: plateLimit.number,
      isMost: false,
      unit: "",
      decimals: 0,
    },
    {
      name: "Tailing factor",
      value: tailing,
      limit: tailingLimit.number,
      isMost: true,
      unit: "",
      decimals: 2,
    },
    {
      name: "Resolution",
      value: resolution,
      limit: resolutionLimit.number,
      isMost: false,
      unit: "",
      decimals: 2,
    },
  ].flatMap(({ value, limit, ...test }) =>
    value === undefined || limit === undefined
      ? []
      : [
          {
            ...test,
            value,
            limit,
            isMet: test.isMost ? value <= limit : value >= limit,
          },
        ],
  );
  const failed = tests.filter(({ isMet }) => !isMet);
  const checks: Check[] = tests.map(
    ({ name, value, limit, isMost, isMet, unit, decimals }) => ({
      level: isMet ? "good" : "missing",
      text: `${name}: ${formatNumber(value, isMet ? decimals : decimals + 2)}${unit}, limit ${isMost ? "at most" : "at least"} ${formatFigures(limit)}${unit}`,
    }),
  );
  if (permitted !== undefined && spread?.relative !== undefined)
    checks.push({
      level: spread.relative <= permitted ? "good" : "missing",
      text: `The pharmacopoeia permits an RSD of ${formatFixed(permitted, 2)}% for ${spread.count} injections and this upper limit, if the monograph states none.`,
    });
  if (upper.number && upper.number > 100 && spread && permitted === undefined)
    checks.push({
      level: "advice",
      text: "The permitted RSD is only defined for 3 to 6 injections.",
    });
  const isPermittedMissed =
    permitted !== undefined && (spread?.relative ?? 0) > permitted;
  const failures = failed.length + (isPermittedMissed ? 1 : 0);
  const count = tests.length + (permitted === undefined ? 0 : 1);
  const hasResult = Boolean(
    plates || spread?.relative !== undefined || tailing,
  );

  return (
    <CalculatorLayout
      inputs={
        <>
          <AreaField
            label="Peak areas of the repeated injections"
            value={text}
            onChange={setText}
            error={error}
          />
          <SegmentedControl
            label="How widths were measured"
            className="flex-wrap"
            options={WIDTHS}
            value={at}
            onChange={setAt}
          />
          <fieldset>
            <legend className="mb-3 text-sm font-medium">Your peak</legend>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Retention time"
                {...time.props}
                suffix="min"
              />
              <NumberField label="Width" {...width.props} suffix="min" />
              <NumberField
                label="Width at 5% height"
                {...low.props}
                suffix="min"
                hint="For the tailing factor"
              />
              <NumberField
                label="Front part at 5%"
                {...front.props}
                suffix="min"
                hint="From the front edge to the line through the top"
                error={
                  front.error ??
                  (isFrontWrong
                    ? "Must be less than the whole width"
                    : undefined)
                }
              />
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              Nearest other peak (optional)
            </legend>
            <div className="grid items-start gap-3 sm:grid-cols-3">
              <NumberField
                label="Its retention time"
                {...otherTime.props}
                suffix="min"
              />
              <NumberField
                label="Its width"
                {...otherWidth.props}
                suffix="min"
              />
              <NumberField
                label="Hold-up time"
                {...holdUp.props}
                suffix="min"
                hint="Of a peak that isn't held back"
                error={
                  holdUp.error ??
                  (isLate ? "Must be before your peak" : undefined)
                }
              />
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              Limits of your method
            </legend>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="RSD, at most"
                {...rsdLimit.props}
                suffix="%"
              />
              <NumberField label="Plates, at least" {...plateLimit.props} />
              <NumberField label="Tailing, at most" {...tailingLimit.props} />
              <NumberField
                label="Resolution, at least"
                {...resolutionLimit.props}
              />
              <NumberField
                label="Upper assay limit (optional)"
                {...upper.props}
                suffix="%"
                hint="Of a pure substance, such as 102.0. Gives the RSD that the pharmacopoeia permits"
              />
            </div>
          </fieldset>
          <FigureActions
            onClear={() => {
              clear();
              setText("");
            }}
          />
        </>
      }
      results={
        hasResult ? (
          <>
            {tests.length > 0 || permitted !== undefined ? (
              <ResultHero
                label="Against the limits you entered"
                value={failures ? `${failures} not met` : `All ${count} met`}
                tone={failures ? "bad" : "good"}
                note={
                  failures
                    ? "Find the cause before you inject samples"
                    : "Check that your method asks for nothing else"
                }
              />
            ) : (
              <ResultHero
                label="Plate number"
                value={plates ? formatNumber(plates, 0) : "–"}
              />
            )}
            <CheckList checks={checks} />
            <ResultRows
              rows={[
                ...(spread?.relative !== undefined
                  ? [
                      {
                        label: "Mean area",
                        value: formatFigures(spread.mean, 7),
                      },
                      {
                        label: "RSD",
                        value: `${formatFixed(spread.relative, 2)}%`,
                      },
                    ]
                  : []),
                ...(plates
                  ? [{ label: "Plates", value: formatNumber(plates, 0) }]
                  : []),
                ...(tailing
                  ? [{ label: "Tailing", value: formatFixed(tailing, 2) }]
                  : []),
                ...(resolution !== undefined
                  ? [{ label: "Resolution", value: formatFixed(resolution, 2) }]
                  : []),
                ...(retention
                  ? [
                      {
                        label: "Retention factor k",
                        value: formatFixed(retention, 2),
                      },
                    ]
                  : []),
                ...(selectivity
                  ? [
                      {
                        label: "Separation factor α",
                        value: formatFixed(selectivity, 2),
                      },
                    ]
                  : []),
              ]}
            />
          </>
        ) : (
          <ResultEmpty>
            Enter the areas, or the time and width of a peak
          </ResultEmpty>
        )
      }
      working={
        (plates || tailing || resolution !== undefined) && (
          <Working
            steps={[
              ...(plates && peak
                ? [
                    {
                      label: "Plates",
                      sum: `${at === "half" ? "5.54" : "16"} × (${formatFigures(peak.time)} ÷ ${formatFigures(peak.width)})²`,
                      result: formatNumber(plates, 0),
                    },
                  ]
                : []),
              ...(resolution !== undefined && peak && other
                ? [
                    {
                      label: "Resolution",
                      sum: `${at === "half" ? "1.18" : "2"} × ${formatFigures(Math.abs(peak.time - other.time))} ÷ (${formatFigures(peak.width)} + ${formatFigures(other.width)})`,
                      result: formatFixed(resolution, 2),
                    },
                  ]
                : []),
              ...(tailing
                ? [
                    {
                      label: "Tailing",
                      sum: `${formatFigures(low.number ?? 0)} ÷ (2 × ${formatFigures(front.number ?? 0)})`,
                      result: formatFixed(tailing, 2),
                    },
                  ]
                : []),
              ...(retention
                ? [
                    {
                      label: "Retention factor",
                      sum: `(${formatFigures(time.number ?? 0)} − ${formatFigures(holdUp.number ?? 0)}) ÷ ${formatFigures(holdUp.number ?? 0)}`,
                      result: formatFixed(retention, 2),
                    },
                  ]
                : []),
            ]}
          />
        )
      }
    />
  );
};

export default SystemSuitabilityCalculator;
