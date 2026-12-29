"use client";

import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";

import {
  AREA_SHAPES,
  BLANK_SURFACE,
  convertSurface,
  readSurface,
  SIDE_KEYS,
  sidesOf,
  totalArea,
  type AreaShape,
  type Surface,
} from "./areas";
import type { LengthUnit } from "./lengths";
import { AddRow, RowCard, useRows } from "./rows";

/** Keeps the surfaces a visitor typed, with what was read from them. */
export const useSurfaces = (
  example: readonly Partial<Surface>[],
  unit: LengthUnit,
) => {
  const list = useRows<Surface>(
    example.map((surface) => ({ ...BLANK_SURFACE, ...surface })),
    BLANK_SURFACE,
    20,
  );
  const read = list.rows.map((row) => readSurface(row, unit));
  return {
    list,
    read,
    /** Square metres of all surfaces together. */
    area: totalArea(read),
    /** Rewrites every side in another unit. */
    convert: (to: LengthUnit) => {
      for (const row of list.rows)
        list.change(row.id, convertSurface(row, unit, to));
    },
  };
};

const PARTS = [
  { value: "plus", label: "Add this" },
  { value: "minus", label: "Take this away" },
] as const;

/** Editable list of surfaces: a shape, its sides, how many there are, and whether to add or take away. */
export const AreaRows = ({
  surfaces: { list, read },
  unit,
}: {
  surfaces: ReturnType<typeof useSurfaces>;
  unit: LengthUnit;
}) => (
  <div className="space-y-3">
    <ul className="space-y-3">
      {list.rows.map((row, index) => (
        <RowCard
          key={row.id}
          title={`Area ${index + 1}`}
          onRemove={
            list.rows.length > 1 ? () => list.remove(row.id) : undefined
          }
        >
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Shape"
              className="col-span-2"
              value={row.shape}
              onChange={(shape) =>
                list.change(row.id, { shape: shape as AreaShape })
              }
              options={AREA_SHAPES}
            />
            {sidesOf(row.shape).map((side, place) => (
              <NumberField
                key={side}
                label={side}
                suffix={unit}
                value={row[SIDE_KEYS[place]]}
                error={read[index].sides[place]?.error}
                onChange={(value) =>
                  list.change(row.id, { [SIDE_KEYS[place]]: value })
                }
              />
            ))}
            <NumberField
              label="How many"
              value={row.count}
              error={read[index].count.error}
              onChange={(count) => list.change(row.id, { count })}
            />
            {(list.rows.length > 1 || row.minus) && (
              <SelectField
                label="Add or take away"
                value={row.minus ? "minus" : "plus"}
                onChange={(part) =>
                  list.change(row.id, { minus: part === "minus" })
                }
                options={PARTS}
              />
            )}
          </div>
        </RowCard>
      ))}
    </ul>
    <AddRow disabled={list.full} onClick={() => list.add()}>
      Add another area
    </AddRow>
  </div>
);
