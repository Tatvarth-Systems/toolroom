import { parseDateLoose, type DateOrder } from "@/tools/data/_table/dates";

/** What a cell becomes in the spreadsheet. */
export type Value =
  | { kind: "text"; text: string }
  | { kind: "number"; value: number; format: string }
  /** Written as YYYY-MM-DD, with a time after it if there was one. */
  | { kind: "date"; iso: string };

export type Decimal = "." | ",";

export type ValueOptions = {
  /** The sign in front of decimals, or null to leave numbers as text. */
  decimal: Decimal | null;
  /** Which part of 01/02/2026 is the day, or null to leave dates as text. */
  order: DateOrder | null;
};

/** Longer digits are account and reference numbers, which a spreadsheet would round or show as 1.2E+15. */
const MOST_DIGITS = 11;

const CODES = String.raw`₹|Rs\.?|INR|US\$|\$|USD|€|EUR|£|GBP|¥|JPY|CHF|AED|AUD|CAD|SGD`;
const CURRENCY = new RegExp(`^(${CODES})\\s*`, "i");
/** In many countries the currency stands behind the amount. */
const CURRENCY_BEHIND = new RegExp(`(?<=\\d)\\s*(${CODES})$`, "i");
const SIGNS: Record<string, string> = {
  "₹": "₹",
  $: "$",
  "€": "€",
  "£": "£",
  "¥": "¥",
};

/** An amount with the mark for credit or debit behind it. */
const MARKED = /^(.*\d.*?)\s*(cr|dr)\.?$/i;

/** Digits grouped in threes, or the Indian way with twos in front, or not at all. */
const GROUPS: Record<Decimal, RegExp> = {
  ".": /^(?:\d+|\d{1,3}(?:[ ']\d{3})+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.\d+)?$|^\.\d+$/,
  ",": /^(?:\d+|\d{1,3}(?:[ ']\d{3})+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$|^,\d+$/,
};

/** Reads an amount, a share or a plain number the way it is printed on statements and invoices. */
export const readNumber = (
  text: string,
  decimal: Decimal,
): { value: number; format: string } | null => {
  let rest = text.trim().replace(/[\u2212\u2013]/g, "-");
  let sign = 1;
  /** Takes a minus, plus or currency sign off the front. */
  const strip = () => {
    const [mark] = /^[-+]\s*/.exec(rest) ?? [];
    if (mark?.startsWith("-")) sign = -sign;
    rest = rest.slice(mark?.length ?? 0);
  };
  if (/^\(.*\)$/.test(rest)) {
    sign = -1;
    rest = rest.slice(1, -1).trim();
  }
  strip();
  const currency = CURRENCY.exec(rest);
  if (currency) {
    rest = rest.slice(currency[0].length);
    strip();
  }
  const behind = currency ? null : CURRENCY_BEHIND.exec(rest);
  if (behind) rest = rest.slice(0, behind.index);
  const isShare = /\d\s*%$/.test(rest);
  if (isShare) rest = rest.replace(/\s*%$/, "");
  // Accounting programs print the minus behind the amount.
  if (/\d-$/.test(rest)) {
    sign = -sign;
    rest = rest.slice(0, -1);
  }
  // Prices in India often end in "/-".
  rest = rest.replace(/\/-$/, "");
  if (!GROUPS[decimal].test(rest)) return null;
  const [whole, fraction = ""] = rest.split(decimal);
  const digits = whole.replace(/\D/g, "");
  if (digits.length > MOST_DIGITS || /^0\d/.test(digits)) return null;
  const value = Number(`${digits || "0"}.${fraction || "0"}`) * sign;
  const places = fraction ? `.${"0".repeat(Math.min(fraction.length, 6))}` : "";
  const base = /\D/.test(whole) ? `#,##0${places}` : `0${places}`;
  const symbol = currency && SIGNS[currency[1]];
  return isShare
    ? { value: Number((value / 100).toPrecision(12)), format: `0${places}%` }
    : {
        value: value || 0,
        format: symbol
          ? `"${symbol}"${base}`
          : behind && SIGNS[behind[1]]
            ? `${base} "${SIGNS[behind[1]]}"`
            : base,
      };
};

/** Finds out whether amounts are written like 1,234.56 or like 1.234,56. */
export const guessDecimal = (tables: readonly string[][][]): Decimal => {
  let [points, commas] = [0, 0];
  for (const cell of tables.flat(2)) {
    if (!/\d/.test(cell)) continue;
    const amount = cell.trim().replace(CURRENCY_BEHIND, "");
    if (/\d\.\d{2}\)?\s*(?:cr|dr|-)?\.?$/i.test(amount)) points += 1;
    else if (/\d,\d{2}\)?\s*(?:cr|dr|-)?\.?$/i.test(amount)) commas += 1;
  }
  return commas > points ? "," : ".";
};

/** Finds out whether 01/02/2026 is in January or in February, from dates that leave no doubt. */
export const guessOrder = (tables: readonly string[][][]): DateOrder => {
  let [days, months] = [0, 0];
  for (const cell of tables.flat(2)) {
    const [, first, second] =
      /^(\d{1,2})[-/.](\d{1,2})[-/.]\d{2,4}\b/.exec(cell.trim()) ?? [];
    if (Number(first) > 12) days += 1;
    if (Number(second) > 12) months += 1;
  }
  return months > days ? "mdy" : "dmy";
};

/** Reads a date, unless the text only happens to look like one, as 1.2 or "May 5" do. */
const readDate = (text: string, order: DateOrder): string | null =>
  /^\S*\d.*[-/. ,].*\d/.test(text) || /^[a-z]/i.test(text)
    ? parseDateLoose(text, order)
    : null;

/** Turns the cells of a table into numbers, dates and text. */
export const toValues = (
  rows: readonly string[][],
  { decimal, order }: ValueOptions,
): Value[][] => {
  const width = Math.max(0, ...rows.map((row) => row.length));
  const columns = Array.from({ length: width }, (_, column) => {
    const cells = rows
      .slice(1)
      .map((row) => row[column] ?? "")
      .filter(Boolean);
    const figures = decimal
      ? cells.filter((cell) => readNumber(cell.replace(MARKED, "$1"), decimal))
      : [];
    return {
      // One entry that looks like a date among names is more likely something else.
      isDate:
        order !== null &&
        cells.filter((cell) => readDate(cell, order)).length >=
          Math.max(1, cells.length * 0.5),
      // Where only some amounts are marked, the others could mean either, so the marked ones stay as they are.
      isMarked:
        figures.length > 0 && figures.every((cell) => MARKED.test(cell)),
    };
  });
  return rows.map((row) =>
    row.map((text, column): Value => {
      const plain: Value = { kind: "text", text };
      if (!text) return plain;
      const { isDate, isMarked } = columns[column];
      if (isDate && order) {
        const iso = readDate(text, order);
        if (iso) return { kind: "date", iso };
      }
      if (!decimal) return plain;
      const marked = isMarked && MARKED.exec(text);
      const number = readNumber(marked ? marked[1] : text, decimal);
      if (!number) return plain;
      const value =
        marked && /^dr$/i.test(marked[2]) ? -number.value : number.value;
      return { kind: "number", ...number, value };
    }),
  );
};

/** Counts how many cells became numbers and dates. */
export const countValues = (values: readonly Value[][]) => {
  const all = values.flat();
  return {
    numbers: all.filter(({ kind }) => kind === "number").length,
    dates: all.filter(({ kind }) => kind === "date").length,
  };
};

/** Writes a value for a CSV file, which knows no formats. */
export const plainText = (value: Value): string =>
  value.kind === "text"
    ? value.text
    : value.kind === "date"
      ? value.iso
      : String(value.value);

/** Writes a value the way a spreadsheet will show it. */
export const displayText = (value: Value): string => {
  if (value.kind !== "number") return plainText(value);
  const { format } = value;
  const isShare = format.endsWith("%");
  const places = /\.(0+)/.exec(format)?.[1].length ?? 0;
  const amount = (isShare ? value.value * 100 : value.value).toLocaleString(
    "en-US",
    {
      minimumFractionDigits: places,
      maximumFractionDigits: places,
      useGrouping: format.includes("#,##0"),
    },
  );
  const symbol = /^"(.+)"/.exec(format)?.[1] ?? "";
  return `${amount.startsWith("-") ? "-" : ""}${symbol}${amount.replace("-", "")}${isShare ? "%" : ""}`;
};

/** Names a column the way spreadsheets do: A to Z, then AA. */
export const columnName = (index: number): string =>
  (index >= 26 ? columnName(Math.floor(index / 26) - 1) : "") +
  String.fromCharCode(65 + (index % 26));
