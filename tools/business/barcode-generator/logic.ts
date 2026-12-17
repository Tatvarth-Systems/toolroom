import { encodeBarcode, type BarcodeFormat } from "@/lib/barcode";
import { formatMoney, formatNumber, readNumber } from "@/lib/money";

import {
  layoutLabel,
  moduleFor,
  type LabelEntry,
  type LabelLayout,
} from "./label";

/** Most products read from a pasted list, and most labels put in one file. */
export const MAX_ROWS = 500;
export const MAX_LABELS = 2_000;

/** A4 in millimetres. */
const PAGE = { width: 210, height: 297 };

/**
 * Thinnest bars worth printing. GS1 sets 80% of normal size as the least for EAN and UPC in shops, and
 * allows 75% on printers that print on demand, such as label printers. For Code 128 this is what
 * ordinary printers manage cleanly.
 */
const MIN_MODULE = { sheet: 0.264, roll: 0.2475, code128: 0.19 } as const;
/** Shorter bars make people aim the scanner again and again. */
const MIN_BAR_HEIGHT = 6;

export type Product = { code: string; name: string; price: string };

export type ProductRow = {
  /** Place in the pasted list, from 1. */
  line: number;
  code: string;
  entry?: LabelEntry;
  problem?: string;
};

/** Turns one product into something to print, or says what is wrong with it. */
export const readProduct = (
  product: Product,
  format: BarcodeFormat,
):
  | { entry: LabelEntry; problem?: undefined }
  | { entry?: undefined; problem: string } => {
  const price = readNumber(product.price);
  if (price.error) return { problem: "The price isn't a number" };
  const { barcode, problem } = encodeBarcode(product.code, format);
  if (!barcode) return { problem };
  return {
    entry: {
      barcode,
      name: product.name.trim(),
      price: price.value === undefined ? "" : formatMoney(price.value),
    },
  };
};

/** Splits a pasted row into code, name and price. Rows copied from a spreadsheet use tabs; typed ones use commas. */
const splitRow = (row: string): Product => {
  const tabbed = row.includes("\t");
  const cells = row.split(tabbed ? "\t" : ",").map((cell) => cell.trim());
  const [code, ...rest] = cells;
  if (tabbed) return { code, name: rest[0] ?? "", price: rest[1] ?? "" };
  // A name can have commas in it, so only a number at the end counts as the price.
  const last = rest.at(-1) ?? "";
  const priced = rest.length > 1 && (last === "" || /\d/.test(last));
  return {
    code,
    name: (priced ? rest.slice(0, -1) : rest).join(", "),
    price: priced ? last : "",
  };
};

/** Says whether a row is a heading such as "SKU, Name, Price" rather than a product. */
const isHeading = (row: string): boolean =>
  /^"?(code|sku|barcode|ean|upc|item code|product code)"?\s*([,\t]|$)/i.test(
    row.trim(),
  );

/** Reads a pasted list with a product on each line. */
export const readList = (
  text: string,
  format: BarcodeFormat,
): { rows: ProductRow[]; skipped: number } => {
  const lines = text
    .split(/\r?\n/)
    .map((row, index) => ({ row, line: index + 1 }))
    .filter(({ row }) => row.trim() !== "")
    .filter(({ row }, index) => index > 0 || !isHeading(row));
  return {
    rows: lines.slice(0, MAX_ROWS).map(({ row, line }) => {
      const product = splitRow(row);
      return { line, code: product.code, ...readProduct(product, format) };
    }),
    skipped: Math.max(0, lines.length - MAX_ROWS),
  };
};

/** What the visitor types about paper, exactly as typed. */
export type PaperForm = {
  kind: "sheet" | "roll";
  columns: string;
  rows: string;
  margin: string;
  gap: string;
  /** Labels already used on the first sheet. */
  skip: string;
  /** Size of one label on a roll. */
  width: string;
  height: string;
  copies: string;
  outline: boolean;
};

export type Paper = {
  kind: PaperForm["kind"];
  page: { width: number; height: number };
  label: { width: number; height: number };
  columns: number;
  rows: number;
  margin: number;
  gap: number;
  skip: number;
  copies: number;
  outline: boolean;
};

const LIMITS = {
  columns: [1, 8],
  rows: [1, 20],
  margin: [0, 40],
  gap: [0, 20],
  skip: [0, 159],
  width: [20, 150],
  height: [10, 150],
  copies: [1, 500],
} as const;

type PaperNumber = keyof typeof LIMITS;

const WHOLE: ReadonlySet<PaperNumber> = new Set([
  "columns",
  "rows",
  "skip",
  "copies",
]);

/** Reads the paper settings; a figure that can't be used gets an error, and then there is no paper. */
export const readPaper = (
  form: PaperForm,
): { paper?: Paper; errors: Partial<Record<PaperNumber, string>> } => {
  const errors: Partial<Record<PaperNumber, string>> = {};
  /** Reads one figure, or 0 with an error when it is out of range. */
  const read = (key: PaperNumber): number => {
    const [low, high] = LIMITS[key];
    const value = readNumber(form[key]).value ?? (low === 0 ? 0 : NaN);
    if (
      value >= low &&
      value <= high &&
      (!WHOLE.has(key) || Number.isInteger(value))
    )
      return value;
    errors[key] =
      `Use ${WHOLE.has(key) ? "a whole number" : "a number"} from ${low} to ${high}`;
    return 0;
  };

  const copies = read("copies");
  if (form.kind === "roll") {
    const label = { width: read("width"), height: read("height") };
    if (Object.keys(errors).length > 0) return { errors };
    return {
      errors,
      paper: {
        kind: "roll",
        page: label,
        label,
        columns: 1,
        rows: 1,
        margin: 0,
        gap: 0,
        skip: 0,
        copies,
        outline: false,
      },
    };
  }

  const [columns, rows, margin, gap, skip] = (
    ["columns", "rows", "margin", "gap", "skip"] as const
  ).map(read);
  if (Object.keys(errors).length > 0) return { errors };
  if (skip >= columns * rows) {
    return {
      errors: { skip: `One sheet has only ${columns * rows} labels` },
    };
  }
  return {
    errors,
    paper: {
      kind: "sheet",
      page: PAGE,
      label: {
        width: (PAGE.width - margin * 2 - gap * (columns - 1)) / columns,
        height: (PAGE.height - margin * 2 - gap * (rows - 1)) / rows,
      },
      columns,
      rows,
      margin,
      gap,
      skip,
      copies,
      outline: form.outline,
    },
  };
};

/** Lays out a product's label for the chosen paper. */
export const layoutFor = (entry: LabelEntry, paper: Paper): LabelLayout =>
  layoutLabel(
    entry,
    paper.label.width,
    paper.label.height,
    moduleFor(entry.barcode, paper.label.width, paper.kind === "roll"),
  );

/** Says where each label goes: page from 0, and its top left corner in millimetres. */
export const placeLabel = (
  index: number,
  paper: Paper,
): { page: number; x: number; y: number } => {
  const perPage = paper.columns * paper.rows;
  const slot = index + paper.skip;
  const onPage = slot % perPage;
  const column = onPage % paper.columns;
  const row = Math.floor(onPage / paper.columns);
  return {
    page: Math.floor(slot / perPage),
    x: paper.margin + column * (paper.label.width + paper.gap),
    y: paper.margin + row * (paper.label.height + paper.gap),
  };
};

/** Warns when a label is too small for its barcode to scan well; undefined when it is fine. */
export const findLabelProblem = (
  { barcode }: LabelEntry,
  layout: LabelLayout,
  kind: Paper["kind"],
): string | undefined => {
  const retail = barcode.format !== "code128";
  const least = retail ? MIN_MODULE[kind] : MIN_MODULE.code128;
  // Sizes are worked out in floating point; a hair under the limit is at the limit.
  if (layout.module < least - 1e-6) {
    const width = Math.ceil(
      barcode.modules *
        (kind === "roll" ? Math.ceil(least / 0.125 - 0.02) * 0.125 : least),
    );
    return `The bars would be ${formatNumber(layout.module, 2)} mm wide, ${retail ? "below the size GS1 sets for shop scanners" : "too thin for most printers"}. Use labels at least ${width} mm wide${retail ? "" : ", or a shorter code"}.`;
  }
  if (layout.barHeight < MIN_BAR_HEIGHT)
    return "The bars would be too short to scan easily. Use a taller label, or leave out the name or price.";
  return undefined;
};
