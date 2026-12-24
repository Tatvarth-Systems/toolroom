import type { TextMark } from "@/tools/image/_kit/marks";

import { lineAt, stackTexts } from "../_maker/blocks";
import type { PageSetting } from "../_maker/deck";

export type Slide = { heading: string; body: string };

/** Reads slides that are separated by empty lines. The first line of each is its heading. */
export const readSlides = (text: string): Slide[] =>
  text
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const [heading, ...rest] = block.split("\n").map((line) => line.trim());
      return {
        heading: heading.replace(/^#+\s+/, ""),
        body: rest.map((line) => line.replace(/^[-*•]\s+/, "• ")).join("\n"),
      };
    });

/** Places the texts of one slide. The first is a cover with large letters. */
export const placeSlide = (
  { heading, body }: Slide,
  { index, count, size, style, name, measure }: PageSetting,
): TextMark[] => {
  const unit = Math.min(size.width, size.height) / 100;
  const edge = 9 * unit;
  const area = {
    x: edge,
    y: edge,
    width: size.width - 2 * edge,
    height: size.height - 2 * edge - 8 * unit,
  };
  const isLarge = index === 0 || !body;
  const main = stackTexts(
    [
      {
        text: heading,
        face: { font: style.font, bold: true },
        color: isLarge ? style.text : style.accent,
        largest: (index === 0 ? 15 : isLarge ? 12 : 9) * unit,
        room: area.height * (body ? (isLarge ? 0.6 : 0.32) : 1),
        gap: 5 * unit,
      },
      {
        text: body,
        face: { font: "sans", bold: false },
        color: isLarge ? style.accent : style.text,
        largest: 6 * unit,
        room: area.height * (isLarge ? 0.32 : 0.6),
      },
    ],
    area,
    style.align,
    measure,
  );
  const foot = {
    area,
    y: size.height - edge,
    size: 3.6 * unit,
    face: { font: "sans", bold: false } as const,
    color: style.text,
  };
  return [
    ...main,
    ...(name ? [lineAt(name, "left", { ...foot, id: 8 }, measure)] : []),
    ...(count > 1
      ? [
          lineAt(
            `${index + 1} / ${count}`,
            "right",
            { ...foot, id: 9 },
            measure,
          ),
        ]
      : []),
  ];
};
