"use client";

import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";

import { PIPE_SIZES } from "./pipes";

type Props = Parameters<typeof NumberField>[0];
type Figure = { number?: number; props: Omit<Props, "label"> };

/** Tells whether a wall fits inside a pipe, in words for its field. */
export const wallError = (
  diameter?: number,
  wall?: number,
): string | undefined =>
  diameter && wall && wall * 2 >= diameter
    ? "Too thick for this pipe"
    : undefined;

/** The size of a pipe: a list of nominal sizes that fills the outside diameter, and the wall. */
export const PipeFields = ({
  diameter,
  wall,
  onSize,
}: {
  diameter: Figure;
  wall?: Figure;
  /** Takes the outside diameter in mm. */
  onSize: (millimetres: number) => void;
}) => {
  const size = PIPE_SIZES.find(
    ([, outside]) => Math.abs(outside - (diameter.number ?? 0)) < 0.6,
  );
  return (
    <div className="grid items-start gap-3 sm:grid-cols-3">
      <SelectField
        label="Pipe size"
        value={size?.[0] ?? ""}
        onChange={(value) => {
          const picked = PIPE_SIZES.find(([name]) => name === value);
          if (picked) onSize(picked[1]);
        }}
        options={[
          ...(size ? [] : [{ value: "", label: "Other" }]),
          ...PIPE_SIZES.map(([value]) => ({ value, label: `${value} inch` })),
        ]}
      />
      <NumberField label="Outside diameter" {...diameter.props} />
      {wall && (
        <NumberField
          label="Wall thickness"
          {...wall.props}
          error={wall.props.error ?? wallError(diameter.number, wall.number)}
        />
      )}
    </div>
  );
};
