import type { Table } from "../_table/table";

/** One output column: copied from a source column, merged from several, or new and empty. */
export type ColumnSpec = {
  id: number;
  /** Source column indexes; one for a plain column, several for a merge, none for a new empty column. */
  sources: number[];
  name: string;
  include: boolean;
  /** Text placed between merged values. */
  separator: string;
  /** Leaves out empty values when merging, so no doubled separators appear. */
  skipEmpty: boolean;
};

export type NameStyle = "snake" | "camel" | "title" | "lower" | "upper";

/** Starts with every column included, in its original order. */
export const initialSpecs = (headers: readonly string[]): ColumnSpec[] =>
  headers.map((header, index) => ({
    id: index,
    sources: [index],
    name: header,
    include: true,
    separator: " ",
    skipEmpty: true,
  }));

/** Builds the edited table from the column list. */
export const applySpecs = (
  table: Table,
  specs: readonly ColumnSpec[],
): Table => {
  const included = specs.filter((spec) => spec.include);
  /** Works out one output cell. */
  const value = (row: readonly string[], spec: ColumnSpec): string => {
    const parts = spec.sources.map((source) => row[source] ?? "");
    return (
      spec.skipEmpty ? parts.filter((part) => part.trim() !== "") : parts
    ).join(spec.separator);
  };
  return {
    headers: included.map((spec) => spec.name),
    rows: table.rows.map((row) => included.map((spec) => value(row, spec))),
  };
};

/** Moves one item in a list up or down by one place. */
export const move = <T>(list: readonly T[], index: number, by: -1 | 1): T[] => {
  const target = index + by;
  if (target < 0 || target >= list.length) return [...list];
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
};

/** Splits a header into words, e.g. "Customer_Name", "customerName" and "customer name" all give customer, name. */
const words = (name: string): string[] =>
  name
    .replace(/([\p{Ll}\d])(\p{Lu})/gu, "$1 $2")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((word) => word.toLocaleLowerCase());

/** Rewrites a header in a naming style, e.g. "Customer Name" → "customer_name". */
export const restyleName = (name: string, style: NameStyle): string => {
  const parts = words(name);
  if (!parts.length) return name.trim();
  switch (style) {
    case "snake":
      return parts.join("_");
    case "camel":
      return parts
        .map((part, index) =>
          index ? part[0].toLocaleUpperCase() + part.slice(1) : part,
        )
        .join("");
    case "title":
      return parts
        .map((part) => part[0].toLocaleUpperCase() + part.slice(1))
        .join(" ");
    case "lower":
      return parts.join(" ");
    case "upper":
      return parts.join(" ").toLocaleUpperCase();
  }
};
