import { splitLines } from "./lines";

/** How the items of a list are separated; `auto` reads lines, or commas when everything is on one line. */
export type ItemSeparator = "auto" | "lines" | "commas" | "any";

const SEPARATORS: Record<Exclude<ItemSeparator, "auto" | "lines">, RegExp> = {
  commas: /\r\n|\r|\n|,/,
  any: /\r\n|\r|\n|[,;\t]/,
};

/** Splits a list into items, leaving out empty ones. */
export const splitItems = (
  text: string,
  separator: ItemSeparator,
): string[] => {
  const how =
    separator === "auto"
      ? splitLines(text).filter((line) => line.trim()).length > 1
        ? "lines"
        : "any"
      : separator;
  return (
    how === "lines" ? splitLines(text) : text.split(SEPARATORS[how])
  ).filter((item) => item.trim());
};
