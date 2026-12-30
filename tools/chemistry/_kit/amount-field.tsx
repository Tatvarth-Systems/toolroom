import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";

/** A figure with its unit beside it. */
export const AmountField = <U extends string>({
  label,
  field,
  unit,
  onUnit,
  units,
}: {
  label: string;
  field: { value: string; error?: string; onChange: (value: string) => void };
  unit: U;
  onUnit: (unit: U) => void;
  units: readonly { value: U; label: string }[];
}) => (
  <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] items-start gap-3">
    <NumberField label={label} {...field} />
    <SelectField
      label="Unit"
      value={unit}
      onChange={(value) => onUnit(value as U)}
      options={units}
    />
  </div>
);
