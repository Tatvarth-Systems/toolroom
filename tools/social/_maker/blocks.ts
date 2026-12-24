import type { TextMark } from "@/tools/image/_kit/marks";
import type { Rect } from "@/tools/image/_kit/size-plan";
import { fitText, LINE } from "@/tools/image/meme-generator/logic";
import type { Face } from "@/tools/pdf/_marks/fonts";

/** Gives the width of a line with letters of one pixel. */
export type Measure = (face: Face, line: string) => number;

/** A text that finds its own size and line breaks. */
export type Block = {
  text: string;
  face: Pick<TextMark, "font" | "bold">;
  color: string;
  /** Largest letters, in pixels. */
  largest: number;
  /** Most room from top to bottom, in pixels. */
  room: number;
  /** Space below, in pixels. */
  gap?: number;
};

/** Fits texts into an area, one below the other, and centers the whole stack from top to bottom. */
export const stackTexts = (
  blocks: readonly Block[],
  area: Rect,
  align: "left" | "center",
  measure: Measure,
): TextMark[] => {
  const fitted = blocks
    .filter(({ text }) => text.trim())
    .map(({ text, face, color, largest, room, gap = 0 }) => {
      /** Measures one line in the font of this text. */
      const own = (line: string) => measure(face, line);
      const { text: lines, size } = fitText(
        text,
        { width: area.width, height: room, largest },
        own,
      );
      const rows = lines.split("\n");
      return {
        lines,
        size,
        face,
        color,
        gap,
        height: rows.length * size * LINE,
        // The painter adds a tenth of the letter height on both sides.
        width: (Math.max(...rows.map(own)) + 0.2) * size,
      };
    });
  const all = fitted.reduce(
    (sum, { height, gap }, index) =>
      sum + height + (index < fitted.length - 1 ? gap : 0),
    0,
  );
  let top = area.y + (area.height - all) / 2;
  return fitted.map(({ lines, size, face, color, gap, height, width }, at) => {
    const y = top + height / 2;
    top += height + gap;
    return {
      ...face,
      kind: "text",
      id: at + 1,
      text: lines,
      size,
      color,
      align,
      ground: "none",
      groundColor: "#000000",
      angle: 0,
      x: align === "left" ? area.x + width / 2 : area.x + area.width / 2,
      y,
    };
  });
};

/** Puts one line at the left or right end of a height. */
export const lineAt = (
  text: string,
  side: "left" | "right",
  {
    area,
    y,
    size,
    face,
    color,
    id,
  }: {
    area: Rect;
    /** Middle of the line. */
    y: number;
    size: number;
    face: Pick<TextMark, "font" | "bold">;
    color: string;
    id: number;
  },
  measure: Measure,
): TextMark => {
  const width = (measure(face, text) + 0.2) * size;
  return {
    ...face,
    kind: "text",
    id,
    text,
    size,
    color,
    align: side,
    ground: "none",
    groundColor: "#000000",
    angle: 0,
    x: side === "left" ? area.x + width / 2 : area.x + area.width - width / 2,
    y,
  };
};
