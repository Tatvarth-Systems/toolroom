"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working, type WorkingStep } from "@/components/tool/working";
import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import {
  formatNumber as formatLocal,
  readNumber,
  formatRupees as rupees,
  type NumberRules,
} from "@/lib/money";

import { compensation, LAND_UNITS, LATE_PERCENT, USER_PERCENT } from "./logic";

const MOST_LINES = 10;
const INDIA = "en-IN";

type Line = Record<string, string>;

/** Writes a number with Indian grouping. */
const formatNumber = (value: number, decimals = 2) =>
  formatLocal(value, decimals, INDIA);

/** Reads a figure of a line, with limits written the Indian way. */
const read = (text: string, rules: NumberRules = {}) =>
  readNumber(text, { locale: INDIA, max: 1e9, ...rules });

/** Lines of figures that can be added and removed, such as one for each crop. */
const Lines = ({
  title,
  note,
  item,
  fields,
  lines,
  onChange,
}: {
  title: string;
  note: string;
  item: string;
  fields: readonly {
    key: string;
    label: string;
    prefix?: string;
    suffix?: string;
  }[];
  lines: readonly Line[];
  onChange: (lines: Line[]) => void;
}) => (
  <section aria-label={title} className="space-y-3">
    <h2 className="font-sans text-sm font-semibold tracking-normal">{title}</h2>
    <p className="text-xs text-muted">{note}</p>
    {lines.map((line, index) => (
      <div key={index} className="flex items-start gap-2">
        <div className="grid min-w-0 flex-1 items-start gap-3 sm:grid-cols-3">
          {fields.map(({ key, label, prefix, suffix }) => (
            <NumberField
              key={key}
              label={`${item} ${index + 1}: ${label}`}
              prefix={prefix}
              suffix={suffix}
              value={line[key]}
              error={read(line[key]).error}
              onChange={(value) =>
                onChange(
                  lines.map((one, at) =>
                    at === index ? { ...one, [key]: value } : one,
                  ),
                )
              }
            />
          ))}
        </div>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Remove ${item.toLowerCase()} ${index + 1}`}
          onClick={() => onChange(lines.filter((_, at) => at !== index))}
          className="mt-6.5"
        >
          <X aria-hidden="true" />
        </Button>
      </div>
    ))}
    <Button
      variant="secondary"
      size="sm"
      disabled={lines.length >= MOST_LINES}
      onClick={() =>
        onChange([
          ...lines,
          Object.fromEntries(fields.map(({ key }) => [key, ""])),
        ])
      }
    >
      <Plus aria-hidden="true" />
      Add {item.toLowerCase()}
    </Button>
  </section>
);

/** Works out compensation under India's pipeline Act: ten per cent of the land plus crops, trees and other damage. */
const RouCompensationCalculator = () => {
  const [unitName, setUnitName] = useState("acre");
  const [crops, setCrops] = useState<Line[]>([
    { area: "2520", yield: "20", price: "2400" },
  ]);
  const [trees, setTrees] = useState<Line[]>([{ count: "3", value: "8000" }]);
  const { figure, clear } = useFigures(
    {
      width: "18",
      length: "140",
      value: "4000000",
      unit: "",
      percent: String(USER_PERCENT),
      other: "0",
      share: "100",
      late: "0",
    },
    { percent: String(USER_PERCENT), share: "100" },
    INDIA,
  );
  const width = figure("width", { exclusiveMin: true, max: 1000 });
  const length = figure("length", { exclusiveMin: true, max: 1e6 });
  const value = figure("value", { exclusiveMin: true, max: 1e12 });
  const ownUnit = figure("unit", { exclusiveMin: true, max: 1e6 });
  const percent = figure("percent", { max: 100 });
  const other = figure("other", { max: 1e12 });
  const share = figure("share", { exclusiveMin: true, max: 100 });
  const late = figure("late", { max: 36_500, integer: true });

  const land = LAND_UNITS.find((one) => one.value === unitName)!;
  const size = land.size ?? ownUnit.number;
  const unitLabel = land.size ? land.label : "unit";
  const area = (width.number ?? 0) * (length.number ?? 0);
  const hasError =
    [width, length, value, percent, other, share, late].some(
      ({ error }) => error,
    ) ||
    [...crops, ...trees].some((line) =>
      Object.values(line).some((text) => read(text).error),
    );
  /** Reads a figure that counts as nothing while it is blank. */
  const of = (text: string) => read(text).value ?? 0;
  const result =
    !hasError && area && size && value.number
      ? compensation({
          area,
          value: value.number,
          unit: size,
          percent: percent.number ?? 0,
          crops: crops.map((line) => ({
            area: of(line.area),
            yield: of(line.yield),
            price: of(line.price),
          })),
          trees: trees.map((line) => ({
            count: of(line.count),
            value: of(line.value),
          })),
          other: other.number ?? 0,
          share: share.number ?? 100,
          daysLate: late.number ?? 0,
        })
      : undefined;
  const steps: WorkingStep[] =
    result && size && value.number
      ? [
          {
            label: "Land under the right of user",
            sum: `${formatNumber(width.number!)} m × ${formatNumber(length.number!)} m`,
            result: `${formatNumber(area)} m²`,
          },
          {
            label: `Market value of that land`,
            sum: `${formatNumber(area)} ÷ ${formatNumber(size)} m² × ${rupees(value.number)}`,
            result: rupees(result.market),
          },
          {
            label: "For the right of user",
            sum: `${rupees(result.market)} × ${formatNumber(percent.number ?? 0)}%`,
            result: rupees(result.user),
          },
          ...crops
            .filter((line) => of(line.area) * of(line.yield) * of(line.price))
            .map((line, index) => ({
              label: `Crop ${index + 1}`,
              sum: `${formatNumber(of(line.area) / size, 4)} ${unitLabel} × ${formatNumber(of(line.yield))} quintals × ${rupees(of(line.price))}`,
              result: rupees(
                (of(line.area) / size) * of(line.yield) * of(line.price),
              ),
            })),
        ]
      : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <p className="text-sm leading-relaxed text-muted">
            For land in India. No owner, village or survey number is needed.
          </p>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField
              label="Width taken for the right of user"
              suffix="m"
              hint="As in the notification"
              {...width.props}
            />
            <NumberField
              label="Length of pipeline in this plot"
              suffix="m"
              {...length.props}
            />
            <SelectField
              label="Land is priced for each"
              value={unitName}
              onChange={setUnitName}
              options={LAND_UNITS}
            />
            {!land.size && (
              <NumberField
                label="Size of that unit"
                suffix="m²"
                hint="The bigha differs from state to state"
                {...ownUnit.props}
              />
            )}
            <NumberField
              label={`Market value for each ${unitLabel}`}
              prefix="₹"
              hint="On the date of the first notification, section 3(1)"
              {...value.props}
            />
            <NumberField
              label="Part of the market value"
              suffix="%"
              hint="10 by the Act. Change it if an order for your project gives more."
              {...percent.props}
            />
          </div>
          <Lines
            title="Standing crops"
            note={`Damaged area, yield in quintals for each ${unitLabel}, and price of a quintal.`}
            item="Crop"
            fields={[
              { key: "area", label: "area", suffix: "m²" },
              { key: "yield", label: "yield" },
              { key: "price", label: "price", prefix: "₹" },
            ]}
            lines={crops}
            onChange={setCrops}
          />
          <Lines
            title="Trees"
            note="Number of trees of one kind, and the value of each."
            item="Trees"
            fields={[
              { key: "count", label: "number" },
              { key: "value", label: "value", prefix: "₹" },
            ]}
            lines={trees}
            onChange={setTrees}
          />
          <div className="grid items-start gap-3 sm:grid-cols-3">
            <NumberField
              label="Other damage"
              prefix="₹"
              hint="Fences, bunds, pipes, lost earnings"
              {...other.props}
            />
            <NumberField label="Your share" suffix="%" {...share.props} />
            <NumberField
              label="Deposit late by"
              suffix="days"
              {...late.props}
            />
          </div>
          <FigureActions
            onClear={() => {
              clear();
              setCrops([]);
              setTrees([]);
            }}
          />
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label="Compensation"
              value={rupees(result.own)}
              note={
                (share.number ?? 100) < 100
                  ? `${formatNumber(share.number!)}% of ${rupees(result.total)}`
                  : "Before any interest"
              }
            />
            <ResultRows
              rows={[
                {
                  label: "Land under the right of user",
                  value: `${formatNumber(area)} m²`,
                },
                {
                  label: "Market value of that land",
                  value: rupees(result.market),
                },
                {
                  label: `For the right of user, ${formatNumber(percent.number ?? 0)}%`,
                  value: rupees(result.user),
                },
                { label: "Crops", value: rupees(result.cropLoss) },
                { label: "Trees", value: rupees(result.treeLoss) },
                { label: "Other damage", value: rupees(other.number ?? 0) },
                ...(result.interest
                  ? [
                      {
                        label: `Interest for ${formatNumber(late.number!)} days at ${LATE_PERCENT}% a year`,
                        value: rupees(result.interest),
                      },
                    ]
                  : []),
              ]}
            />
            <p className="text-xs leading-relaxed text-muted">
              An estimate. The competent authority sets the market value and the
              damage. The land stays with its owner.
            </p>
          </>
        ) : (
          <ResultEmpty>
            {hasError
              ? "Correct the marked figures"
              : "Enter the strip and the market value"}
          </ResultEmpty>
        )
      }
      working={steps.length > 0 && <Working steps={steps} />}
    />
  );
};

export default RouCompensationCalculator;
