"use client";

import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { readNumber } from "@/lib/money";
import { AddRow, useRows } from "@/tools/calculators/_kit/rows";

export type Reading = { first: string; second: string };

const BLANK: Reading = { first: "", second: "" };

/** Keeps a list of repeated readings, each with two figures, and reads the finished ones. */
export const useReadings = (example: readonly Reading[], max = 10) => {
  const list = useRows<Reading>(example, BLANK, max);
  const read = list.rows.map((row) => ({
    row,
    first: readNumber(row.first, { exclusiveMin: true }),
    second: readNumber(row.second),
  }));
  return { ...list, read };
};

type Readings = ReturnType<typeof useReadings>;

/** Rows for repeated readings, such as a weight and a titre in each. */
export const ReadingsField = ({
  title,
  labels,
  units,
  readings,
}: {
  title: string;
  labels: readonly [string, string];
  units: readonly [string, string];
  readings: Readings;
}) => (
  <fieldset className="space-y-3">
    <legend className="mb-1 text-sm font-medium">{title}</legend>
    <ol className="space-y-3">
      {readings.read.map(({ row, first, second }, index) => (
        <li
          key={row.id}
          className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2.25rem] items-start gap-2"
        >
          <NumberField
            label={`${labels[0]} ${index + 1}`}
            value={row.first}
            onChange={(value) => readings.change(row.id, { first: value })}
            error={first.error}
            suffix={units[0]}
          />
          <NumberField
            label={`${labels[1]} ${index + 1}`}
            value={row.second}
            onChange={(value) => readings.change(row.id, { second: value })}
            error={second.error}
            suffix={units[1]}
          />
          {readings.rows.length > 1 && (
            <Button
              variant="ghost"
              size="icon"
              className="mt-7"
              aria-label={`Remove reading ${index + 1}`}
              onClick={() => readings.remove(row.id)}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </li>
      ))}
    </ol>
    <AddRow disabled={readings.full} onClick={() => readings.add()}>
      Add a reading
    </AddRow>
  </fieldset>
);
