import type { ReadLine, ReadWord } from "../_kit/hidden-text";
import { median, type PageText } from "../_kit/page-text";
import type { Size } from "../_kit/paper";

type Box = { x0: number; y0: number; x1: number; y1: number };

/** The part of what Tesseract gives back that is used here. Places are pixels of the picture it was given. */
export type Reading = readonly {
  paragraphs: readonly {
    lines: readonly {
      baseline: Box;
      bbox: Box;
      rowAttributes: { rowHeight: number };
      words: readonly { text: string; confidence: number; bbox: Box }[];
    }[];
  }[];
}[];

/** Below this, a reading is a guess about a stain or a drawing. */
const NOISE = 30;

/** Signs alone are often dirt on the paper, so they have to be surer than letters. */
const isNoise = (text: string, sure: number): boolean =>
  !text.trim() || sure < (/[\p{L}\p{N}]/u.test(text) ? NOISE : 60);

/** Takes off what is left of a table frame beside a word. */
const tidy = (text: string): string =>
  text
    .trim()
    .replace(/^[|¦]+|[|¦]+$/g, "")
    .normalize("NFC");

/** Turns a reading into lines on the page as shown. The picture may have been turned to stand upright. */
export const toLines = (
  reading: Reading,
  { width, height, scale, turn }: Size & { scale: number; turn: number },
): ReadLine[] => {
  /** Finds the point of the page that a point of the turned picture shows. */
  const place = (u: number, v: number): [number, number] => {
    const [x, y] = [u / scale, v / scale];
    if (turn === 90) return [y, height - x];
    if (turn === 180) return [width - x, height - y];
    if (turn === 270) return [width - y, x];
    return [x, y];
  };
  return reading
    .flatMap(({ paragraphs }) => paragraphs.flatMap(({ lines }) => lines))
    .map(({ baseline, bbox, rowAttributes, words }): ReadLine => {
      const { x0, y0, x1, y1 } = baseline;
      const [across, down] = [x1 - x0, y1 - y0];
      const isFlat = Math.abs(across) >= Math.abs(down);
      const size =
        rowAttributes.rowHeight ||
        (isFlat ? bbox.y1 - bbox.y0 : bbox.x1 - bbox.x0);
      /** Finds the point of the line that is level with one end of a word. */
      const pointAt = (box: Box, isStart: boolean): [number, number] => {
        if (isFlat) {
          const x = across >= 0 === isStart ? box.x0 : box.x1;
          return place(x, y0 + ((x - x0) * down) / (across || 1));
        }
        // Text that runs up or down the page, as beside a table.
        const y = down >= 0 === isStart ? box.y0 : box.y1;
        return place(x0 + ((y - y0) * across) / down, y);
      };
      return {
        size: size / scale,
        words: words
          .map((word) => ({ ...word, text: tidy(word.text) }))
          .filter(({ text, confidence }) => !isNoise(text, confidence))
          .map(({ text, confidence, bbox: box }) => ({
            text,
            sure: confidence,
            from: pointAt(box, true),
            to: pointAt(box, false),
          })),
      };
    })
    .filter(({ words }) => words.length);
};

/** Says how sure a reading is as a whole, from 0 to 100, with long words counting more. */
export const howSure = (lines: readonly ReadLine[]): number => {
  let [sum, letters] = [0, 0];
  for (const { words } of lines)
    for (const { text, sure } of words) {
      sum += sure * text.length;
      letters += text.length;
    }
  return letters ? sum / letters : 0;
};

/** Counts the letters and digits of a page that are text already. */
export const countLetters = ({ layers }: PageText): number =>
  layers.reduce(
    (sum, { pieces }) =>
      sum +
      pieces.reduce(
        (own, { text }) => own + (text.match(/[\p{L}\p{N}]/gu)?.length ?? 0),
        0,
      ),
    0,
  );

/** Leaves out words where the page has text of its own, so that nothing is found twice. */
export const dropKnown = (
  lines: readonly ReadLine[],
  { layers }: PageText,
): ReadLine[] => {
  /** Whether the middle of a word lies on a piece of text. */
  const isKnown = ({ from, to }: ReadWord, size: number): boolean => {
    const [x, y] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    // The middle of the letters lies above the line they stand on.
    const up = [
      ((to[1] - from[1]) / length) * size * 0.3,
      (-(to[0] - from[0]) / length) * size * 0.3,
    ];
    return layers.some(({ angle, pieces }) => {
      const radians = (angle * Math.PI) / 180;
      const [cos, sin] = [Math.cos(radians), Math.sin(radians)];
      const [across, down] = [x + up[0], y + up[1]];
      const along = across * cos + down * sin;
      const below = down * cos - across * sin;
      return pieces.some(
        ({ left, right, baseline, size: own }) =>
          along > left - own * 0.2 &&
          along < right + own * 0.2 &&
          below > baseline - own &&
          below < baseline + own * 0.3,
      );
    });
  };
  return lines
    .map(({ size, words }) => ({
      size,
      words: words.filter((word) => !isKnown(word, size)),
    }))
    .filter(({ words }) => words.length);
};

/** Finds the direction in which a line runs, in degrees clockwise. */
const angleOf = ({ words }: ReadLine): number => {
  const [start, end] = [words[0].from, words.at(-1)!.to];
  return (Math.atan2(end[1] - start[1], end[0] - start[0]) * 180) / Math.PI;
};

/** Finds the nearest right angle, from 0 to 270. */
const toRight = (angle: number): number =>
  (((Math.round(angle / 90) * 90) % 360) + 360) % 360;

/** Puts lines that run the same way together, those with the most letters first. */
const byDirection = (
  lines: readonly ReadLine[],
): { angle: number; lines: ReadLine[] }[] => {
  const groups = new Map<number, { lines: ReadLine[]; letters: number }>();
  for (const line of lines) {
    const angle = toRight(angleOf(line));
    const group = groups.get(angle) ?? { lines: [], letters: 0 };
    groups.set(angle, group);
    group.lines.push(line);
    for (const { text } of line.words) group.letters += text.length;
  }
  return [...groups]
    .sort(([, a], [, b]) => b.letters - a.letters)
    .map(([angle, group]) => ({ angle, lines: group.lines }));
};

/** Says how far a page has to be turned clockwise so that most of its text stands upright. */
export const turnOf = (lines: readonly ReadLine[]): number =>
  (360 - (byDirection(lines)[0]?.angle ?? 0)) % 360;

/** Finds how many degrees lines lean away from the angle they should have, when the paper lay crooked in the scanner. */
const findLean = (lines: readonly ReadLine[], angle: number): number =>
  median(
    lines
      // A single word says little about the direction.
      .filter(({ words }) => words.length > 1)
      .map((line) => ((angleOf(line) - angle + 900) % 360) - 180),
  );

/** Describes lines that were read the way the text of a PDF is described, to write them out in the same forms. */
export const toPageText = (
  lines: readonly ReadLine[],
  { width, height }: Size,
): PageText => ({
  width,
  height,
  across: [],
  down: [],
  layers: byDirection(lines).map(({ angle, lines: own }) => {
    const radians = ((angle + findLean(own, angle)) * Math.PI) / 180;
    const [cos, sin] = [Math.cos(radians), Math.sin(radians)];
    return {
      angle,
      pieces: own.flatMap(({ size, words }) =>
        words.map(({ text, from, to }) => ({
          text,
          left: from[0] * cos + from[1] * sin,
          right: to[0] * cos + to[1] * sin,
          baseline:
            ((from[1] + to[1]) / 2) * cos - ((from[0] + to[0]) / 2) * sin,
          size: size * 0.75,
        })),
      ),
    };
  }),
});
