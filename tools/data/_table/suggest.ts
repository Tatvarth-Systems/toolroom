import { parseLooseNumber, type Table } from "./table";

/** Picks starting columns for a summary: a text column with a handful of values to group by, and an amount-like number column. */
export const suggestFields = (
  table: Table,
): { label: number | null; value: number | null } => {
  const columns = table.headers.map((_, index) =>
    table.rows.map((row) => (row[index] ?? "").trim()).filter(Boolean),
  );
  const numeric = columns.map(
    (values) =>
      values.length > 0 &&
      values.filter((value) => parseLooseNumber(value) !== null).length >=
        values.length * 0.8 &&
      !values.some((value) => /^0\d/.test(value)),
  );
  const texts = numeric.flatMap((isNumber, index) => (isNumber ? [] : [index]));
  const grouped = texts.find((index) => {
    const distinct = new Set(columns[index]).size;
    return distinct > 1 && distinct <= Math.min(20, columns[index].length / 2);
  });
  const label = grouped ?? texts[0] ?? null;
  const numbers = numeric.flatMap((isNumber, index) =>
    isNumber &&
    index !== label &&
    !/(^|_|\s)(id|no|year|pin|zip)$/i.test(table.headers[index] ?? "")
      ? [index]
      : [],
  );
  const money = numbers.find((index) =>
    /amount|total|price|sales|revenue|value|cost|profit/i.test(
      table.headers[index] ?? "",
    ),
  );
  return { label, value: money ?? numbers[0] ?? null };
};
