import type { Size } from "../_kit/paper";
import {
  ASCENT,
  DESCENT,
  type LineMark,
  type Look,
  type Mark,
} from "../_marks/marks";
import {
  EDGES,
  mirrorSpot,
  placeInSpot,
  type Edge,
  type Spot,
} from "../_marks/slots";

/** Words in braces that stand for something of the page or file. */
export const TOKENS = [
  { value: "{page}", label: "Page number" },
  { value: "{pages}", label: "Last page number" },
  { value: "{date}", label: "Date" },
  { value: "{file}", label: "File name" },
] as const;

export const DATE_STYLES = ["long", "us", "slashes", "iso"] as const;

export type DateStyle = (typeof DATE_STYLES)[number];

/** Writes a day such as "2026-12-23" in one of the usual ways. */
export const writeDate = (iso: string, style: DateStyle): string => {
  const day = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(day.getTime())) return "";
  if (style === "iso") return iso;
  return new Intl.DateTimeFormat(style === "us" ? "en-US" : "en-GB", {
    timeZone: "UTC",
    ...(style === "slashes"
      ? { day: "2-digit", month: "2-digit", year: "numeric" }
      : { day: "numeric", month: "long", year: "numeric" }),
  }).format(day);
};

export type HeaderSettings = {
  pages: readonly number[];
  texts: Readonly<Partial<Record<Spot, string>>>;
  /** The number of the first page that gets a header or footer. */
  start: number;
  date: string;
  file: string;
  look: Look;
  margin: { edge: number; side: number };
  /** Draws a thin line between the text and the page. */
  rule: boolean;
  mirrored: boolean;
};

/** Draws the line below a header or above a footer. */
const ruleFor = (
  edge: Edge,
  { width, height }: Size,
  { look, margin }: HeaderSettings,
): LineMark => {
  const gap = margin.edge + look.size * (ASCENT + DESCENT + 0.35);
  const y = edge === "top" ? gap : height - gap;
  return {
    kind: "line",
    from: [margin.side, y],
    to: [width - margin.side, y],
    stroke: look.color,
    thickness: 0.6,
  };
};

/** Works out what goes at the top and bottom of each page. */
export const planHeaders = (
  sizes: readonly Size[],
  settings: HeaderSettings,
): Map<number, Mark[]> => {
  const { pages, texts, start, date, file, look, margin, rule, mirrored } =
    settings;
  const [first, last] = [Math.min(...pages), Math.max(...pages)];
  const used = (Object.entries(texts) as [Spot, string][]).filter(([, text]) =>
    text.trim(),
  );
  if (!used.length) return new Map();
  return new Map(
    pages.map((page) => {
      const size = sizes[page];
      const marks: Mark[] = used.map(([spot, text]) =>
        placeInSpot(
          text
            .replaceAll("{page}", String(start + page - first))
            .replaceAll("{pages}", String(start + last - first))
            .replaceAll("{date}", date)
            .replaceAll("{file}", file),
          mirrored && (page - first) % 2 ? mirrorSpot(spot) : spot,
          size,
          look,
          margin,
        ),
      );
      for (const edge of EDGES)
        if (rule && used.some(([spot]) => spot.startsWith(edge)))
          marks.push(ruleFor(edge, size, settings));
      return [page, marks];
    }),
  );
};
