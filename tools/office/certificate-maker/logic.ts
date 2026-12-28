import type { DayNumber } from "@/lib/dates";
import { uniqueNames } from "@/tools/data/_table/zip";

import {
  escapeXml,
  fitText,
  INK,
  MUTED,
  rectAt,
  wrapText,
  type Drawing,
  type Measure,
} from "../_kit/draw";
import { fileNameOf } from "../_kit/file-name";
import { longDay, readPicture } from "../_kit/letter";
import { fillText, lookupIn, readList, type MergeList } from "../_kit/merge";
import { fields, list, text, whole } from "../_kit/work";

export const DESIGNS = [
  { value: "classic", label: "Classic frame" },
  { value: "band", label: "Color band" },
  { value: "corners", label: "Corners" },
  { value: "plain", label: "Thin line" },
] as const;
export const PAPERS = [
  { value: "a4", label: "A4" },
  { value: "letter", label: "US Letter" },
] as const;

/** Most certificates made at once. */
export const MOST_PEOPLE = 500;
export const MOST_SIGNERS = 3;

export type Signer = { name: string; title: string; picture: string };
export type Certificate = {
  design: (typeof DESIGNS)[number]["value"];
  paper: (typeof PAPERS)[number]["value"];
  isUpright: boolean;
  color: string;
  organisation: string;
  logo: string;
  title: string;
  lead: string;
  name: string;
  body: string;
  signers: Signer[];
  /** Text before the number, such as "EX-2027-". */
  prefix: string;
  first: number;
  isNumbered: boolean;
  people: string;
};

/** Texts to start from. */
export const KINDS = [
  {
    label: "Course completed",
    title: "Certificate of Completion",
    lead: "This is to certify that",
    body: "has successfully completed the course {{Course}} on {{Date|date}}.",
  },
  {
    label: "Taking part",
    title: "Certificate of Participation",
    lead: "This certificate is presented to",
    body: "for taking part in {{Course}} on {{Date|date}}.",
  },
  {
    label: "Achievement",
    title: "Certificate of Achievement",
    lead: "This certificate is awarded to",
    body: "for an outstanding result in {{Course}} on {{Date|date}}.",
  },
  {
    label: "Internship",
    title: "Internship Certificate",
    lead: "This is to certify that",
    body: "has completed an internship in {{Course}}, which ended on {{Date|date}}.",
  },
  {
    label: "Thanks",
    title: "Certificate of Appreciation",
    lead: "With sincere thanks to",
    body: "for the help with {{Course}} on {{Date|date}}.",
  },
] as const;

/** Returns the example shown at first. */
export const exampleCertificate = (today: DayNumber): Certificate => ({
  design: "classic",
  paper: "a4",
  isUpright: false,
  color: "#1d4ed8",
  organisation: "Example Training Institute",
  logo: "",
  title: KINDS[0].title,
  lead: KINDS[0].lead,
  name: "{{Name}}",
  body: KINDS[0].body,
  signers: [
    { name: "Asha Rao", title: "Course Leader", picture: "" },
    { name: "Dev Nair", title: "Director", picture: "" },
  ],
  prefix: "ETI-2027-",
  first: 1,
  isNumbered: true,
  people: [
    "Name\tCourse\tDate",
    ...[
      ["Bilal Khan", "Food Safety Basics"],
      ["Charu Mehta", "Food Safety Basics"],
      ["Esha Patil", "Store Management"],
    ].map((row) => [...row, longDay(today)].join("\t")),
  ].join("\n"),
});

/** Reads a saved certificate field by field. */
export const restoreCertificate = (saved: unknown): Certificate | undefined => {
  const from = fields(saved);
  if (!("people" in from) || !("lead" in from)) return undefined;
  const color = text(from.color, 7);
  return {
    design:
      DESIGNS.find(({ value }) => value === from.design)?.value ?? "classic",
    paper: PAPERS.find(({ value }) => value === from.paper)?.value ?? "a4",
    isUpright: from.isUpright === true,
    color: /^#[\da-f]{6}$/i.test(color) ? color : "#1d4ed8",
    organisation: text(from.organisation),
    logo: readPicture(from.logo),
    title: text(from.title),
    lead: text(from.lead),
    name: text(from.name),
    body: text(from.body, 1000),
    signers: list(from.signers, MOST_SIGNERS, (entry) => {
      const signer = fields(entry);
      return {
        name: text(signer.name),
        title: text(signer.title),
        picture: readPicture(signer.picture),
      };
    }),
    prefix: text(from.prefix, 40),
    first: whole(from.first, 0, 9_999_999, 1),
    isNumbered: from.isNumbered === true,
    people: text(from.people, 1_000_000),
  };
};

/** One certificate with its fields filled in. */
export type Filled = {
  title: string;
  lead: string;
  name: string;
  body: string;
  number: string;
};

/** Reads the list of people. */
export const peopleOf = ({ people }: Certificate): MergeList => {
  const all = readList(people);
  return { ...all, rows: all.rows.slice(0, MOST_PEOPLE) };
};

/** Gives the number of a certificate, with as many digits as the last one needs and at least three. */
export const numberOf = (
  { prefix, first, isNumbered }: Certificate,
  index: number,
  count: number,
): string =>
  isNumbered
    ? `${prefix}${String(first + index).padStart(Math.max(3, String(first + count - 1).length), "0")}`
    : "";

/** Fills in the fields for one person. */
export const fillCertificate = (
  certificate: Certificate,
  people: MergeList,
  index: number,
): Filled => {
  const number = numberOf(certificate, index, people.rows.length);
  const lookup = lookupIn(people, people.rows[index] ?? [], { Number: number });
  /** Fills one text. */
  const fill = (template: string) => fillText(template, lookup).trim();
  return {
    title: fill(certificate.title),
    lead: fill(certificate.lead),
    name: fill(certificate.name),
    body: fill(certificate.body),
    number,
  };
};

/** Names the file of each certificate after the person. */
export const certificateNames = (
  filled: readonly Filled[],
  ending: string,
): string[] =>
  uniqueNames(
    filled.map(
      ({ name, number }, index) =>
        `${fileNameOf([number, name].filter(Boolean).join(" ")) || index + 1}.${ending}`,
    ),
  );

/** Size of the paper in millimetres, turned as chosen. */
export const paperSize = ({
  paper,
  isUpright,
}: Pick<Certificate, "paper" | "isUpright">): [number, number] => {
  const [short, long] = paper === "a4" ? [210, 297] : [215.9, 279.4];
  return isUpright ? [short, long] : [long, short];
};

/** Fonts that come with nearly every device; the drawing has to work without loading any. */
export const SERIF =
  "Georgia, 'Times New Roman', 'Noto Serif', 'Noto Serif Devanagari', serif";

/** Mixes a colour with white; 0 keeps it. */
const tint = (color: string, share: number): string =>
  `#${[1, 3, 5]
    .map((at) => {
      const value = parseInt(color.slice(at, at + 2), 16);
      return Math.round(value + (255 - value) * share)
        .toString(16)
        .padStart(2, "0");
    })
    .join("")}`;

/** Draws the frame of a design. */
const drawFrame = (
  { design, color }: Certificate,
  width: number,
  height: number,
): string[] => {
  /** Draws an empty rectangle at some distance from the edge. */
  const frame = (inset: number, line: number, look: string) =>
    rectAt(
      inset,
      inset,
      width - 2 * inset,
      height - 2 * inset,
      "none",
      `stroke="${look}" stroke-width="${line}"`,
    );
  switch (design) {
    case "classic":
      return [
        frame(28, 7, color),
        frame(41, 1.5, color),
        ...[
          [41, 41],
          [width - 41, 41],
          [41, height - 41],
          [width - 41, height - 41],
        ].map(
          ([x, y]) =>
            `<path d="M${x} ${y - 13}L${x + 13} ${y}L${x} ${y + 13}L${x - 13} ${y}Z" fill="#fff" stroke="${color}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4" fill="${color}"/>`,
        ),
      ];
    case "band":
      return [
        rectAt(0, 0, width, 34, color),
        rectAt(0, 34, width, 5, tint(color, 0.6)),
        rectAt(0, height - 34, width, 34, color),
        rectAt(0, height - 39, width, 5, tint(color, 0.6)),
      ];
    case "corners": {
      const size = Math.min(width, height) * 0.3;
      return [
        `<path d="M0 0H${size}L0 ${size}Z" fill="${color}"/>`,
        `<path d="M${size} 0H${size * 1.18}L0 ${size * 1.18}V${size}Z" fill="${tint(color, 0.6)}"/>`,
        `<path d="M${width} ${height}H${width - size}L${width} ${height - size}Z" fill="${color}"/>`,
        `<path d="M${width - size} ${height}H${width - size * 1.18}L${width} ${height - size * 1.18}V${height - size}Z" fill="${tint(color, 0.6)}"/>`,
      ];
    }
    default:
      return [frame(34, 1.5, tint(color, 0.3))];
  }
};

/** Breaks a text into lines of similar length, so that no single word is left on the last one. */
const balance = (
  ...[words, width, size, most, measure, isBold]: Parameters<typeof wrapText>
): string[] => {
  /** Breaks the text at a width. */
  const wrap = (at: number) => wrapText(words, at, size, most, measure, isBold);
  const lines = wrap(width);
  if (lines.length < 2 || lines.at(-1)?.endsWith("…")) return lines;
  let best = lines;
  for (let share = 0.95; share >= 0.5; share -= 0.05) {
    const next = wrap(width * share);
    // Narrower lines may neither add a line nor cut a word.
    if (next.length > lines.length || next.some((line) => line.endsWith("…")))
      break;
    best = next;
  }
  return best;
};

/** Draws a certificate. The text is as large as the space above the signatures allows. */
export const drawCertificate = (
  certificate: Certificate,
  filled: Filled,
  measure: Measure,
): Drawing => {
  const [width, height] = paperSize(certificate).map((side) =>
    Math.round((side / 25.4) * 96),
  );
  const center = width / 2;
  const { color, signers, logo } = certificate;
  const room = width - 2 * (certificate.design === "corners" ? 170 : 110);
  const signed = signers.filter(
    ({ name, title, picture }) => name.trim() || title.trim() || picture,
  );
  const top = 72;
  const bottom = height - (signed.length ? 196 : 96);

  /** Sets the text at a scale and says how high it gets. */
  const layOut = (scale: number) => {
    const parts: string[] = [];
    let y = 0;
    /** Adds lines of text, centred. */
    const add = (
      words: string,
      size: number,
      most: number,
      { gap = 0, look = INK, isBold = false, extra = "" } = {},
    ) => {
      if (!words) return;
      y += gap * scale;
      const lines = balance(words, room, size * scale, most, measure, isBold);
      for (const line of lines) {
        y += size * scale * 1.3;
        parts.push(
          `<text x="${center}" y="${(y - size * scale * 0.3).toFixed(1)}" font-size="${(size * scale).toFixed(2)}" fill="${look}" text-anchor="middle"${isBold ? ' font-weight="600"' : ""}${extra}>${escapeXml(line)}</text>`,
        );
      }
    };
    if (logo) {
      const tall = 78 * scale;
      parts.push(
        `<image href="${logo}" x="${center - 150}" y="0" width="300" height="${tall}" preserveAspectRatio="xMidYMid meet"/>`,
      );
      y += tall + 8 * scale;
    }
    add(certificate.organisation.trim(), 22, 2, { look: MUTED });
    add(filled.title, 46, 2, { gap: 14, look: color, isBold: true });
    add(filled.lead, 19, 2, { gap: 18, look: MUTED });
    // A long name gets smaller before it is broken into two lines.
    const nameSize = Math.max(
      28,
      Math.min(
        46,
        (46 * room * scale) / Math.max(1, measure(filled.name, 46 * scale)),
      ),
    );
    add(filled.name, nameSize, 2, { gap: 14 });
    if (filled.name) {
      y += 8 * scale;
      parts.push(
        `<path d="M${center - room * 0.3} ${y.toFixed(1)}H${center + room * 0.3}" stroke="${tint(color, 0.4)}" stroke-width="1.5"/>`,
      );
    }
    for (const [index, line] of filled.body.split(/\r?\n/).entries())
      add(line, 20, 5, { gap: index ? 4 : 16 });
    return { parts, high: y };
  };

  let scale = 1.3;
  let laid = layOut(scale);
  while (laid.high > bottom - top && scale > 0.4) {
    scale -= 0.05;
    laid = layOut(scale);
  }
  const start = top + Math.max(0, (bottom - top - laid.high) / 2);

  const each = room / Math.max(1, signed.length);
  const line = Math.min(230, each - 24);
  const signatures = signed.flatMap(({ name, title, picture }, index) => {
    const x = center - room / 2 + each * (index + 0.5);
    /** Writes a line under the signature. */
    const under = (words: string, y: number, size: number, look: string) =>
      words.trim() &&
      `<text x="${x}" y="${y}" font-size="${size}" fill="${look}" text-anchor="middle">${escapeXml(fitText(words.trim(), each - 12, size, measure))}</text>`;
    return [
      picture &&
        `<image href="${picture}" x="${x - line / 2}" y="${height - 184}" width="${line}" height="54" preserveAspectRatio="xMidYMax meet"/>`,
      `<path d="M${x - line / 2} ${height - 126}H${x + line / 2}" stroke="${MUTED}"/>`,
      under(name, height - 106, 16, INK),
      under(title, height - 88, 13, MUTED),
    ].filter(Boolean);
  });
  const number =
    filled.number &&
    `<text x="${center}" y="${height - 58}" font-size="11" fill="${MUTED}" text-anchor="middle">${escapeXml(`No. ${filled.number}`)}</text>`;

  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="${SERIF}">${rectAt(0, 0, width, height, "#fff")}${drawFrame(certificate, width, height).join("")}<g transform="translate(0 ${start.toFixed(1)})">${laid.parts.join("")}</g>${signatures.join("")}${number}</svg>`,
    width,
    height,
  };
};
