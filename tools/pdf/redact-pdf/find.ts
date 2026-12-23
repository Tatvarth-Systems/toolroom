import {
  findPlaces,
  KINDS,
  type Kind,
} from "@/tools/security/text-redactor/logic";

import {
  gapBetween,
  isApart,
  makeLines,
  readingOrder,
  slicePiece,
  splitPiece,
  WIDE,
  type PageText,
  type Piece,
} from "../_kit/page-text";
import type { Box } from "../_marks/marks";

/** Details that can be told by their form. Names can't, so those have to be typed. */
export const DETAILS = KINDS.filter(({ id }) => id !== "NAME" && id !== "CODE");

export type Wanted = {
  words: readonly string[];
  /** Leaves out matches inside longer words. */
  wholeWords: boolean;
  details: ReadonlySet<Kind>;
};

/** Something that was found, with the areas it covers. It can go over the end of a line. */
export type Match = { text: string; boxes: Box[] };

/** Text of a page in reading order, with the piece each letter came from. */
type Stretch = {
  text: string;
  angle: number;
  places: { piece: Piece; start: number }[];
};

/** Writes the text of a page as stretches that can be searched. */
const stretchesOf = ({ layers }: PageText): Stretch[] =>
  layers.flatMap(({ angle, pieces }) =>
    readingOrder(pieces).map((part) => {
      const places: Stretch["places"] = [];
      let text = "";
      for (const line of makeLines(part)) {
        if (text) text += "\n";
        line.pieces.forEach((piece, index) => {
          places.push({ piece, start: text.length });
          text += piece.text;
          const next = line.pieces[index + 1];
          if (!next || !isApart(piece, next)) return;
          const isWide =
            gapBetween(piece, next) > Math.max(piece.size, next.size) * WIDE;
          // The numbers of two table cells aren't one long number.
          text += isWide ? "\t" : " ";
        });
      }
      return { text, angle, places };
    }),
  );

/** Whether a script joins or stacks its letters, so that the place of a single one can only be guessed. */
const isJoined = (text: string): boolean =>
  /[\p{M}\p{Script=Arabic}\p{Script=Hebrew}]/u.test(text);

/** Finds the area of a piece on the page as people see it. */
const areaOf = (piece: Piece, angle: number, isPadded: boolean): Box => {
  const { left, right, baseline, size } = piece;
  const pad = isPadded ? size * (isJoined(piece.text) ? 0.5 : 0.1) : 0;
  const radians = (angle * Math.PI) / 180;
  const [cos, sin] = [Math.cos(radians), Math.sin(radians)];
  const corners = [left - pad, right + pad].flatMap((x) =>
    [baseline - size * 0.95, baseline + size * 0.28].map((y) => [
      x * cos - y * sin,
      x * sin + y * cos,
    ]),
  );
  const [xs, ys] = [0, 1].map((axis) => corners.map((point) => point[axis]));
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
};

/** Finds the areas that a part of the text takes up, one for each line. */
const boxesOf = (
  { angle, places }: Stretch,
  start: number,
  end: number,
): Box[] => {
  const parts: Piece[] = [];
  for (const { piece, start: at } of places) {
    const [from, to] = [
      Math.max(0, start - at),
      Math.min(piece.text.length, end - at),
    ];
    if (from >= to) continue;
    const part = slicePiece(piece, from, to);
    const last = parts.at(-1);
    if (
      last &&
      Math.abs(last.baseline - part.baseline) < part.size * 0.3 &&
      gapBetween(last, part) < part.size * WIDE
    )
      parts[parts.length - 1] = {
        ...last,
        text: last.text + part.text,
        left: Math.min(last.left, part.left),
        right: Math.max(last.right, part.right),
        size: Math.max(last.size, part.size),
        // The letters of two pieces no longer follow one list of stops.
        stops: undefined,
      };
    else parts.push(part);
  }
  return parts
    .flatMap((part) => {
      if (angle % 90 === 0) return [part];
      // One box around slanted text would cover far too much.
      const steps = Math.max(
        1,
        Math.round((part.right - part.left) / part.size),
      );
      const width = (part.right - part.left) / steps;
      return Array.from({ length: steps }, (_, step) => ({
        ...part,
        left: part.left + step * width,
        right: part.left + (step + 1) * width,
      }));
    })
    .map((part) => areaOf(part, angle, true));
};

/** Escapes a text for use in a pattern, and lets a space match the end of a line. */
const toPattern = (text: string): string =>
  text
    .split(/\s+/)
    .map((word) => word.replace(/[\\^$.*+?()[\]{}|/-]/g, "\\$&"))
    .join(String.raw`\s+`);

/** Finds words and personal details on a page. */
export const findMatches = (
  page: PageText,
  { words, wholeWords, details }: Wanted,
): Match[] => {
  const own = words
    .map((word) => word.normalize("NFKC").trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map(toPattern);
  const pattern =
    own.length &&
    new RegExp(
      wholeWords
        ? String.raw`(?<![\p{L}\p{M}\p{N}])(?:${own.join("|")})(?![\p{L}\p{M}\p{N}])`
        : own.join("|"),
      "giu",
    );
  return stretchesOf(page).flatMap((stretch) => {
    const found = [
      ...(pattern
        ? [...stretch.text.matchAll(pattern)].map(({ 0: text, index }) => ({
            start: index,
            end: index + text.length,
          }))
        : []),
      // A number can go over the end of a line, so the text is also read as one long line.
      ...(details.size
        ? [stretch.text, stretch.text.replaceAll("\n", " ")].flatMap((text) =>
            findPlaces(text, details),
          )
        : []),
    ].filter(
      ({ start, end }, index, all) =>
        !all.some(
          (other, place) =>
            other.start <= start &&
            other.end >= end &&
            (other.end - other.start > end - start || place < index),
        ),
    );
    return found.map(({ start, end }) => ({
      text: stretch.text.slice(start, end).replace(/\s+/g, " "),
      boxes: boxesOf(stretch, start, end),
    }));
  });
};

/** Whether one area lies inside another, give or take a point. */
export const isInside = (inner: Box, outer: Box): boolean =>
  inner.x >= outer.x - 1 &&
  inner.y >= outer.y - 1 &&
  inner.x + inner.width <= outer.x + outer.width + 1 &&
  inner.y + inner.height <= outer.y + outer.height + 1;

/** What the marks of a page cover, and the text that stays readable. */
export type Coverage = { covered: string[]; rest: string };

/** Brings a text into a form that can be compared. */
export const plain = (text: string): string =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

/** Sorts the words of a page into those below a mark and those beside it. */
export const splitByMarks = (
  page: PageText,
  boxes: readonly Box[],
): Coverage => {
  const covered: string[] = [];
  const rests: string[] = [];
  for (const { angle, places, text } of stretchesOf(page)) {
    let run = "";
    let rest = "";
    let at = 0;
    /** Ends a row of covered words. */
    const close = () => {
      if (plain(run)) covered.push(plain(run));
      run = "";
    };
    for (const { piece, start } of places) {
      let from = 0;
      for (const word of splitPiece(piece, /\S+/g)) {
        const offset = piece.text.indexOf(word.text, from);
        from = offset + word.text.length;
        const area = areaOf(word, angle, false);
        const [x, y] = [area.x + area.width / 2, area.y + area.height / 2];
        const isCovered = boxes.some(
          (box) =>
            x >= box.x &&
            x <= box.x + box.width &&
            y >= box.y &&
            y <= box.y + box.height,
        );
        const gap = text.slice(at, start + offset);
        at = start + from;
        if (isCovered) {
          run += gap + word.text;
          rest += " \u0000 ";
        } else {
          close();
          rest += gap + word.text;
        }
      }
    }
    close();
    rests.push(rest);
  }
  return { covered, rest: rests.join("\n") };
};

/** Shortest text that is looked for elsewhere. Shorter ones come up by chance. */
const SHORTEST = 4;

/** Finds texts that are covered in one place but can still be read in another. */
export const findLeaks = (
  pages: readonly Coverage[],
): { text: string; pages: number[] }[] => {
  const texts = new Set(
    pages
      .flatMap(({ covered }) => covered)
      .filter((text) => text.length >= SHORTEST),
  );
  const rests = pages.map(
    ({ rest }) =>
      ` ${rest.normalize("NFKC").toLowerCase().replace(/\s+/g, " ")} `,
  );
  return [...texts].flatMap((text) => {
    const pattern = new RegExp(
      String.raw`(?<![\p{L}\p{N}])${toPattern(text)}(?![\p{L}\p{N}])`,
      "u",
    );
    const found = rests.flatMap((rest, page) =>
      pattern.test(rest) ? [page] : [],
    );
    return found.length ? [{ text, pages: found }] : [];
  });
};
