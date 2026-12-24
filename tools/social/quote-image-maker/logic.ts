import type { TextMark } from "@/tools/image/_kit/marks";
import type { Rect } from "@/tools/image/_kit/size-plan";

import { stackTexts, type Block } from "../_maker/blocks";
import type { PageSetting } from "../_maker/deck";
import { textArea } from "../_maker/templates";

export type Quote = { words: string; author: string };

/** Takes off quotation marks around a text, since the picture has its own. */
const bare = (text: string): string =>
  text.replace(/^["“„«]\s*([\s\S]*?)\s*["”“»]$/, "$1").trim();

/** Reads quotes that are separated by empty lines. A last line that starts with a dash names who said it. */
export const readQuotes = (text: string): Quote[] =>
  text
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const lines = block.split("\n").map((line) => line.trim());
      const last = /^[-–—]+\s*(\S.*)$/.exec(lines[lines.length - 1]);
      return last && lines.length > 1
        ? { words: bare(lines.slice(0, -1).join("\n")), author: last[1] }
        : { words: bare(lines.join("\n")), author: "" };
    });

/** Leaves a share of the shorter side free around an area. */
export const inset = (area: Rect, share: number): Rect => {
  const by = Math.min(area.width, area.height) * share;
  return {
    x: area.x + by,
    y: area.y + by,
    width: area.width - 2 * by,
    height: area.height - 2 * by,
  };
};

/** Places a quotation mark, the quote and its author on a picture. */
export const placeQuote = (
  { words, author }: Quote,
  { size, style, name, measure }: PageSetting,
): TextMark[] => {
  const area = inset(textArea(size), 0.09);
  const unit = Math.min(area.width, area.height) / 100;
  const foot = name ? 9 * unit : 0;
  const blocks: Block[] = [
    {
      text: "“",
      face: { font: "serif", bold: true },
      color: style.accent,
      largest: 26 * unit,
      room: 32 * unit,
      // The sign hangs at the top of its line, with nothing below.
      gap: -13 * unit,
    },
    {
      text: words,
      face: { font: style.font, bold: true },
      color: style.text,
      largest: 12.5 * unit,
      room: area.height - foot - (author ? 35 : 22) * unit,
      gap: 5 * unit,
    },
    {
      text: author,
      face: { font: "sans", bold: false },
      color: style.accent,
      largest: 5.2 * unit,
      room: 8 * unit,
    },
  ];
  const main = stackTexts(
    blocks,
    { ...area, height: area.height - foot },
    style.align,
    measure,
  );
  const signature = stackTexts(
    [
      {
        text: name,
        face: { font: "sans", bold: false },
        color: style.text,
        largest: 4 * unit,
        room: foot,
      },
    ],
    { ...area, y: area.y + area.height - foot, height: foot },
    style.align,
    measure,
  );
  return [...main, ...signature].map((mark, index) => ({
    ...mark,
    id: index + 1,
  }));
};
