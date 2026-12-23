import type { Pick } from "../_kit/assemble";
import type { PageSize } from "../_kit/types";

/** One sheet of the new file: a page of the original, or an empty page. */
export type Sheet = {
  key: string;
  page?: number;
  turn: number;
  /** Size of an empty page. */
  size?: { width: number; height: number };
};

/** Lists the pages of a file as they are. */
export const startSheets = (count: number): Sheet[] =>
  Array.from({ length: count }, (_, page) => ({
    key: `p${page}`,
    page,
    turn: 0,
  }));

/** Moves the chosen sheets, kept together in their order, in front of the sheet now at `before`. */
export const moveSheets = <Item extends { key: string }>(
  sheets: readonly Item[],
  keys: ReadonlySet<string>,
  before: number,
): Item[] => {
  /** Whether a sheet is being moved. */
  const moved = ({ key }: Item) => keys.has(key);
  return [
    ...sheets.slice(0, before).filter((sheet) => !moved(sheet)),
    ...sheets.filter(moved),
    ...sheets.slice(before).filter((sheet) => !moved(sheet)),
  ];
};

/** Puts a copy behind each chosen sheet. `mark` makes the keys of the copies unique. */
export const duplicateSheets = (
  sheets: readonly Sheet[],
  keys: ReadonlySet<string>,
  mark: string,
): Sheet[] =>
  sheets.flatMap((sheet) =>
    keys.has(sheet.key)
      ? [sheet, { ...sheet, key: `${sheet.key}+${mark}` }]
      : [sheet],
  );

/** Adds an empty page behind the last chosen sheet, or at the end, as large as the page before it. */
export const insertBlank = (
  sheets: readonly Sheet[],
  keys: ReadonlySet<string>,
  sizes: readonly PageSize[],
  mark: string,
): Sheet[] => {
  const last = sheets.findLastIndex(({ key }) => keys.has(key));
  const at = last < 0 ? sheets.length : last + 1;
  const neighbour = sheets[at - 1] ?? sheets[at];
  const { width, height } = neighbour?.size ??
    sizes[neighbour?.page ?? 0] ?? { width: 595, height: 842 };
  const sideways = neighbour?.page !== undefined && neighbour.turn % 180 !== 0;
  return [
    ...sheets.slice(0, at),
    {
      key: `b${mark}`,
      turn: 0,
      size: sideways ? { width: height, height: width } : { width, height },
    },
    ...sheets.slice(at),
  ];
};

/** Turns sheets into the list of pages to build. */
export const toPicks = (sheets: readonly Sheet[]): Pick[] =>
  sheets.map(({ page, turn, size }) =>
    page === undefined
      ? { blank: true, width: size?.width ?? 595, height: size?.height ?? 842 }
      : { source: 0, page, turn },
  );

/** Whether nothing was changed yet. */
export const isUnchanged = (sheets: readonly Sheet[], count: number): boolean =>
  sheets.length === count &&
  sheets.every(({ page, turn }, index) => page === index && !turn);
