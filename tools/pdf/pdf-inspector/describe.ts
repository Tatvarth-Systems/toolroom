import { pluralize } from "@/lib/utils";
import { formatBytes } from "@/tools/data/_table/format";

import type { Size } from "../_kit/paper";
import { showDate } from "../_kit/pdf-date";
import {
  groupSizes,
  listPages,
  type FontReport,
  type Inspection,
  type Lock,
} from "./report";

/** Everything that is known about a file. */
export type Subject = {
  name: string;
  bytes: number;
  sizes: readonly Size[];
  /** How many letters each page holds as text. */
  letters: readonly number[];
  inspection: Inspection;
};

export type Fact = { label: string; value: string };
export type Section = { title: string; facts: Fact[] };

/** Fewer letters than this don't make a page of text; a scan often carries a stamp or a page number. */
const FEW_LETTERS = 10;

const FONT_STATES: Record<FontReport["state"], string> = {
  full: "in the file",
  part: "in the file, only the letters in use",
  missing: "not in the file",
};

/** Writes a length in points as millimeters. */
const toMm = (points: number): number => Math.round((points * 25.4) / 72);

/** Lists a value only when there is one. */
const fact = (label: string, value: string): Fact[] =>
  value ? [{ label, value }] : [];

/** Says what a lock allows. */
const describeLock = (lock: Lock): Fact[] => [
  {
    label: "Encryption",
    value: `${lock.method}${lock.isWeak ? ", outdated" : ""}`,
  },
  {
    label: "Printing",
    value: { high: "allowed", low: "only in low quality", none: "not allowed" }[
      lock.printing
    ],
  },
  ...(
    [
      ["Copying text", lock.copying],
      ["Changing", lock.changing],
      ["Taking pages in and out", lock.assembling],
      ["Commenting", lock.commenting],
      ["Filling in fields", lock.filling],
    ] as const
  ).map(([label, isAllowed]) => ({
    label,
    value: isAllowed ? "allowed" : "not allowed",
  })),
];

/** Finds the pages that hold no text. */
export const emptyOfText = (letters: readonly number[]): number[] =>
  letters.flatMap((count, page) => (count < FEW_LETTERS ? [page] : []));

/** Says on which pages there is text. */
const describeText = (letters: readonly number[]): string => {
  const bare = emptyOfText(letters);
  if (!bare.length) return "on every page";
  return bare.length === letters.length
    ? "none, the pages are pictures or drawings"
    : `on all pages except ${listPages(bare)}`;
};

/** Puts what is known about a file into groups of facts. */
export const describeFile = ({
  bytes,
  sizes,
  letters,
  inspection,
}: Subject): Section[] => {
  const { properties, lock, signatures } = inspection;
  return [
    {
      title: "File",
      facts: [
        { label: "Size", value: formatBytes(bytes) },
        { label: "PDF version", value: inspection.version || "unknown" },
        ...fact("Title", properties.title),
        ...fact("Author", properties.author),
        ...fact("Written with", properties.creator),
        ...fact("PDF made by", properties.producer),
        ...fact("Created", properties.created && showDate(properties.created)),
        ...fact(
          "Changed",
          properties.modified && showDate(properties.modified),
        ),
        ...fact("Language", inspection.language),
        ...fact("Archive standard", inspection.archive),
        {
          label: "Tags for screen readers",
          value: inspection.isTagged ? "yes" : "no",
        },
        ...(inspection.isLinear
          ? [{ label: "Fast web view", value: "yes" }]
          : []),
      ],
    },
    {
      title: "Pages",
      facts: [
        { label: "Number of pages", value: String(sizes.length) },
        ...groupSizes(sizes).map(({ width, height, paper, pages }, _, all) => ({
          label: all.length > 1 ? `Page ${listPages(pages)}` : "Page size",
          value: `${toMm(width)} × ${toMm(height)} mm${
            paper ? `, ${paper} ${width > height ? "sideways" : "upright"}` : ""
          }`,
        })),
        { label: "Text", value: describeText(letters) },
        { label: "Pictures", value: String(inspection.pictures) },
        { label: "Bookmarks", value: String(inspection.bookmarks) },
        ...(inspection.layers
          ? [{ label: "Layers", value: String(inspection.layers) }]
          : []),
        ...(inspection.fields
          ? [
              {
                label: "Form fields",
                value: `${inspection.fields}${inspection.isXfa ? ", in the XFA format" : ""}`,
              },
            ]
          : []),
        ...(inspection.comments
          ? [
              {
                label: "Comments and drawings",
                value: String(inspection.comments),
              },
            ]
          : []),
      ],
    },
    {
      title: "Protection",
      facts: [
        ...(lock
          ? describeLock(lock)
          : [{ label: "Encryption", value: "none" }]),
        ...signatures.map(({ signer, date, reason }) => ({
          label: "Digital signature",
          value: [signer || "without a name", date && showDate(date), reason]
            .filter(Boolean)
            .join(", "),
        })),
      ],
    },
  ];
};

/** Something worth knowing, with a tool that helps if there is one. */
export type Advice = { text: string; slug?: string; label?: string };

/** Lists what could cause trouble or a surprise. */
export const findAdvice = ({
  sizes,
  letters,
  inspection,
}: Subject): Advice[] => {
  const {
    lock,
    fonts,
    scripts,
    launches,
    submits,
    startsAction,
    films,
    isXfa,
    comments,
    attachments,
    signatures,
  } = inspection;
  const missing = fonts.filter(({ state }) => state === "missing");
  const bare = emptyOfText(letters);
  return [
    ...(scripts
      ? [
          {
            text: `The file holds ${pluralize(scripts, "small program")} (JavaScript). They are common in forms, but be careful if you don't know the sender.`,
          },
        ]
      : []),
    ...(launches
      ? [
          {
            text: "A link in this file tries to start a program or open another file on your computer. Don't click it unless you expect that.",
          },
        ]
      : []),
    ...(startsAction
      ? [{ text: "Something runs as soon as the file is opened." }]
      : []),
    ...(submits
      ? [{ text: "A button in this file sends what you typed to a server." }]
      : []),
    ...(films
      ? [
          {
            text: `The file holds ${pluralize(films, "film, sound or 3D model", "films, sounds or 3D models")}, which few programs can play.`,
          },
        ]
      : []),
    ...(isXfa
      ? [
          {
            text: "The form is made in XFA, which few programs besides Adobe's and Firefox show.",
          },
        ]
      : []),
    ...(missing.length
      ? [
          {
            text: `${pluralize(missing.length, "font isn't", "fonts aren't")} in the file: ${missing
              .slice(0, 3)
              .map(({ name }) => name)
              .join(
                ", ",
              )}. Other devices and print shops will use a similar one.`,
          },
        ]
      : []),
    ...(lock?.isWeak
      ? [
          {
            text: "The encryption is outdated and can be broken. Protect the file again to renew it.",
            slug: "protect-pdf",
            label: "Open Protect PDF",
          },
        ]
      : []),
    ...(bare.length
      ? [
          {
            text:
              bare.length === sizes.length
                ? "There is no text to search or copy. The file is most likely a scan."
                : `Page ${listPages(bare)} has no text to search or copy.`,
          },
        ]
      : []),
    ...(comments
      ? [
          {
            text: "Comments can show who wrote them. Flatten or remove them before you pass the file on.",
            slug: "flatten-pdf",
            label: "Open Flatten PDF",
          },
        ]
      : []),
    ...(attachments.length
      ? [
          {
            text: "Other files travel inside this one. Look at them before you pass it on.",
          },
        ]
      : []),
    ...(signatures.length
      ? [
          {
            text: "This page reads what a signature says, but doesn't check whether it is valid. Adobe Reader does.",
          },
        ]
      : []),
  ];
};

/** Says whether the letters of a font are in the file. */
export const describeFont = ({ state }: FontReport): string =>
  FONT_STATES[state];

/** Writes the whole report as plain text. */
export const writeReport = (subject: Subject): string => {
  const { name, inspection } = subject;
  const { fonts, attachments, links } = inspection;
  /** Writes a heading with its lines. */
  const block = (title: string, lines: readonly string[]) =>
    lines.length
      ? [`${title}\n${lines.map((line) => `  ${line}`).join("\n")}`]
      : [];
  return [
    name,
    ...describeFile(subject).flatMap(({ title, facts }) =>
      block(
        title,
        facts.map(({ label, value }) => `${label}: ${value}`),
      ),
    ),
    ...block(
      "Fonts",
      fonts.map(
        (font) =>
          `${font.name}, ${font.kind}, ${describeFont(font)}, page ${listPages(font.pages)}`,
      ),
    ),
    ...block(
      "Attached files",
      attachments.map(({ name: file, size }) =>
        size === undefined ? file : `${file}, ${formatBytes(size)}`,
      ),
    ),
    ...block(
      "Links",
      links.map(({ address, count }) =>
        count > 1 ? `${address} (${count} times)` : address,
      ),
    ),
    ...block(
      "Good to know",
      findAdvice(subject).map(({ text }) => text),
    ),
  ].join("\n\n");
};
