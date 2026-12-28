import { MONTH_NAMES, parseDay, toIsoDate, type DayNumber } from "@/lib/dates";

import { fields, text } from "./work";

/** A piece of a letter. The page, the print and the Word file are all made from these. */
export type Block =
  | { kind: "title"; text: string }
  | { kind: "heading"; text: string }
  | { kind: "text"; text: string; isBold?: boolean }
  /** Two texts at the ends of one line, such as the reference and the date. */
  | { kind: "ends"; left: string; right: string }
  | {
      kind: "table";
      head?: string[];
      rows: { cells: string[]; isBold?: boolean }[];
      /** Aligns all columns but the first to the right. */
      isMoney?: boolean;
    }
  | { kind: "sign"; people: { picture: string; lines: string[] }[] }
  | { kind: "page" };

/** Who writes: the head of the paper and the person who signs. */
export type Sender = {
  company: string;
  address: string;
  contact: string;
  logo: string;
  signer: string;
  signerTitle: string;
  signature: string;
};

export type Letter = { sender: Sender; blocks: Block[] };

export const EXAMPLE_SENDER: Sender = {
  company: "Example Foods Private Limited",
  address: "12 Station Road, Pune 411001",
  contact: "hr@example.com | 020 5550 0100",
  logo: "",
  signer: "Asha Rao",
  signerTitle: "Head of HR",
  signature: "",
};

/** Largest picture kept, as the length of its data URL. */
const MOST_PICTURE = 2_000_000;

/** Reads a picture that was saved; anything but a plain picture is dropped. */
export const readPicture = (value: unknown): string =>
  typeof value === "string" &&
  value.length <= MOST_PICTURE &&
  /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z\d+/]+=*$/.test(value)
    ? value
    : "";

/** Reads a saved sender field by field. */
export const restoreSender = (saved: unknown): Sender => {
  const from = fields(saved);
  return {
    company: text(from.company),
    address: text(from.address, 500),
    contact: text(from.contact, 300),
    logo: readPicture(from.logo),
    signer: text(from.signer),
    signerTitle: text(from.signerTitle),
    signature: readPicture(from.signature),
  };
};

/** Writes a day as letters do, e.g. "4 January 2027". */
export const longDay = (day: DayNumber): string => {
  const [year, month, date] = toIsoDate(day).split("-").map(Number);
  return `${date} ${MONTH_NAMES[month - 1]} ${year}`;
};

/** Writes the date of a date field, or a marked gap when it is blank. */
export const dayOr = (iso: string, gap: string): string => {
  const day = parseDay(iso);
  return day === undefined ? `[${gap}]` : longDay(day);
};

/** Gives the text of a field, or a marked gap when it is blank. */
export const textOr = (value: string, gap: string): string =>
  value.trim() || `[${gap}]`;

/** Splits text at empty lines into paragraphs. */
export const paragraphs = (value: string): Block[] =>
  value
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => ({ kind: "text", text: part }));

/** Lists the gaps that are still in a letter, such as "Name". */
export const gapsIn = ({ blocks }: Letter): string[] => [
  ...new Set(
    [...JSON.stringify(blocks).matchAll(/\[([A-Z][^[\]"{}]{1,40})\]/g)].map(
      ([, gap]) => gap,
    ),
  ),
];
