import { TextField } from "@/components/ui/text-field";

import type { SubstanceResult } from "./substance";

/** Box for a formula, a common name or a molar mass, with a line that shows how it was read. */
export const SubstanceField = ({
  label = "Substance",
  value,
  onChange,
  substance,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  substance: SubstanceResult;
}) => (
  <TextField
    label={label}
    value={value}
    onChange={onChange}
    error={substance.error}
    hint={
      substance.hint ??
      "Formula, common name or molar mass, such as NaCl or 58.44"
    }
    spellCheck={false}
    autoCapitalize="off"
    maxLength={200}
  />
);
