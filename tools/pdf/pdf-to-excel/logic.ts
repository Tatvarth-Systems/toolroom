import { writeCsv } from "@/tools/data/_table/csv";

import type { OutputFile } from "../_kit/document";
import type { PageText } from "../_kit/page-text";
import {
  findPageTables,
  joinBlocks,
  wholePage,
  type Block,
} from "../_kit/tables";
import { plainText, type Value } from "./values";

/** Whether tables are looked for, or everything on a page is taken as one. */
export type Mode = "tables" | "pages";

/** A table with a key that stays the same while options change. */
export type KeyedTable = { key: string; blocks: Block[]; cuts: number[] };

/** Finds the tables on the chosen pages. One that goes on over several pages counts once. */
export const findTables = (
  pages: readonly PageText[],
  chosen: readonly number[],
  mode: Mode,
): KeyedTable[] => {
  const find = mode === "tables" ? findPageTables : wholePage;
  const blocks = [...chosen]
    .sort((a, b) => a - b)
    .filter((page) => !isTurned(pages[page]))
    .map((page) => find(pages[page], page));
  return joinBlocks(blocks).map((table) => ({
    ...table,
    key: `${mode}-${table.blocks[0].page}-${Math.round(table.blocks[0].top)}`,
  }));
};

/** Whether most of the text on a page runs sideways or upside down. */
export const isTurned = ({ layers }: PageText): boolean =>
  layers.length > 0 && layers[0].angle !== 0;

/** Tables smaller than this share of the largest are left out at first, since address blocks look like tables too. */
const WORTH = 0.1;

/** Says which tables are worth saving, by their number of cells. */
export const pickTables = (sizes: readonly number[]): boolean[] => {
  const most = Math.max(...sizes, 0);
  return sizes.map((size) => size >= most * WORTH);
};

/** Writes each table as a CSV file. The byte order mark makes Excel read ₹ and names correctly. */
export const writeCsvFiles = (
  tables: readonly { name: string; values: Value[][] }[],
  base: string,
): OutputFile[] =>
  tables.map(({ values }, index) => ({
    name: `${base}${tables.length > 1 ? `-table-${index + 1}` : ""}.csv`,
    data: new TextEncoder().encode(
      writeCsv(
        values.map((row) => row.map(plainText)),
        { bom: true, guardFormulas: true },
      ),
    ),
  }));
