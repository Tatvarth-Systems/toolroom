import { cssFont } from "./fonts";
import { isWritable, tidyLine } from "./letters";
import {
  ASCENT,
  DESCENT,
  LEADING,
  type Box,
  type Look,
  type TextMark,
} from "./marks";

/** Finds how wide a line is in points. The font has to be installed, see `useFaces`. */
export type Measure = (text: string, look: Look) => number;

let context: CanvasRenderingContext2D | null | undefined;

/** Measures a line with the browser. */
export const measureLine: Measure = (text, look) => {
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) return text.length * look.size * 0.5;
  const line = tidyLine(text);
  context.font = cssFont(look, 100);
  // Text in the file is set without kerning. Drawn text is set by the browser, with it.
  context.fontKerning = isWritable(line) ? "none" : "auto";
  return (context.measureText(line).width * look.size) / 100;
};

/** Breaks one word that is wider than a line. */
const breakWord = (word: string, fits: (text: string) => boolean): string[] => {
  const parts = [""];
  const letters = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  for (const { segment } of letters.segment(word)) {
    const longer = parts[parts.length - 1] + segment;
    if (fits(longer) || !parts[parts.length - 1])
      parts[parts.length - 1] = longer;
    else parts.push(segment);
  }
  return parts;
};

/** Breaks text into lines that are no wider than asked. Line breaks and spaces that were typed stay. */
export const wrapText = (
  text: string,
  look: Look,
  width: number,
  measure: Measure = measureLine,
): string[] => {
  /** Whether a line fits. Spaces at its end may stick out. */
  const fits = (line: string) => measure(line.trimEnd(), look) <= width + 0.01;
  return text.split(/\r\n?|\n/).flatMap((paragraph) => {
    const lines = [""];
    for (const word of paragraph.match(/\s*\S+\s*$|\s*\S+/g) ?? [paragraph]) {
      const line = lines[lines.length - 1] + word;
      if (fits(line)) lines[lines.length - 1] = line;
      else {
        const [first, ...rest] = breakWord(word.trimStart(), fits);
        if (lines[lines.length - 1].trim()) lines.push(first, ...rest);
        else lines.splice(-1, 1, first, ...rest);
      }
    }
    return lines.map((line) => line.trimEnd());
  });
};

/** Finds the area that text takes up, before any turn. */
export const textBox = (
  { lines, x, y, align = "start", ...look }: TextMark,
  measure: Measure = measureLine,
): Box => {
  const width = Math.max(1, ...lines.map((line) => measure(line, look)));
  return {
    x: x - width * { start: 0, middle: 0.5, end: 1 }[align],
    y: y - look.size * ASCENT,
    width,
    height: look.size * ((lines.length - 1) * LEADING + ASCENT + DESCENT),
  };
};
