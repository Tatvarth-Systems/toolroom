import type { Failure, MadeFile } from "../_kit/types";

/** A sheet and what is set on it. */
export type SheetState = {
  name: string;
  protected: boolean;
  hidden: boolean;
};

/** What was found in a workbook. */
export type Workbook = {
  name: string;
  sheets: SheetState[];
  /** Whether sheets can't be added, renamed or shown. */
  structure: boolean;
  /** Whether Excel asks for a password before it lets somebody save changes. */
  writeLock: boolean;
  signed: boolean;
  macros: boolean;
};

export type Unprotected = { made: MadeFile[]; failed: Failure[] };

/** Matches an element without content, or with it, by its name without a prefix. */
const elementOf = (name: string): RegExp =>
  new RegExp(
    `<((?:[\\w.-]+:)?${name})(?=[\\s/>])(?:[^>"']|"[^"]*"|'[^']*')*?(?:/>|>[\\s\\S]*?</\\1>)`,
    "g",
  );

/** Takes an element out of XML text. Sheets can be huge, so they are changed as text and not read as a whole. */
export const withoutElement = (xml: string, name: string): string =>
  xml.replace(elementOf(name), "");

/** Tells whether XML text has an element. */
export const hasElement = (xml: string, name: string): boolean =>
  elementOf(name).test(xml);

/** Tells whether there is something to take off. */
export const isGuarded = ({
  sheets,
  structure,
  writeLock,
}: Workbook): boolean =>
  structure || writeLock || sheets.some((sheet) => sheet.protected);
