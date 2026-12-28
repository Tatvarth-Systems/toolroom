import type { Check } from "@/components/tool/check-list";

import type { checkFields } from "./merge";

/** Lists row numbers for reading, e.g. "2, 5, 9 and 12 more". */
export const rowText = (rows: readonly number[]): string => {
  const shown = rows.slice(0, 5).join(", ");
  return rows.length > 5 ? `${shown} and ${rows.length - 5} more` : shown;
};

/** Says in words which fields have no column and which cells are empty. */
export const fieldChecks = ({
  missing,
  empty,
}: ReturnType<typeof checkFields>): Check[] => [
  ...(missing.length
    ? [
        {
          level: "missing" as const,
          text: `Your list has no column for ${missing.map((name) => `{{${name}}}`).join(", ")}. The headings have to match.`,
        },
      ]
    : []),
  ...empty.map(({ name, rows }) => ({
    level: "advice" as const,
    text: `${name} is empty for ${rows.length === 1 ? "person" : "people"} number ${rowText(rows)}.`,
  })),
];
