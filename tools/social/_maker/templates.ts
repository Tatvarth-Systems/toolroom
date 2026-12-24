import { unitOf, type Mark, type TextMark } from "@/tools/image/_kit/marks";
import { wholeOf, type Rect } from "@/tools/image/_kit/size-plan";

import type { ImageSize } from "../_kit/image-sizes";
import { SCREEN } from "../_kit/safe-zones";
import type { Ground } from "./ground";
import { SIZE_GUIDES } from "./size-guides";

/** One text of a template. Lengths are in percent of the shorter side, counted from the middle, so that it fits every shape. */
export type TemplateText = Pick<TextMark, "text" | "size" | "font" | "color"> &
  Partial<Pick<TextMark, "bold" | "ground" | "groundColor">> & {
    /** Distance from the middle downwards. */
    down: number;
    /** Distance from the middle to the right in percent of the width. Upright pictures have no room for it. */
    across?: number;
  };

export type Template = {
  id: string;
  name: string;
  ground: Exclude<Ground, { kind: "photo" }>;
  texts: readonly TemplateText[];
};

/** Part of an upright screen that apps leave free, as a share of its sides. Only the buttons of TikTok reach a little into it. */
const FREE = { x: 0.18, y: 0.151, width: 0.64, height: 0.498 };
/** Largest square inside a circle. */
const ROUND = { x: 0.147, y: 0.147, width: 0.706, height: 0.706 };

/** Finds the part of a picture in which texts can be seen everywhere. */
export const textArea = (size: ImageSize): Rect => {
  const own = SIZE_GUIDES[size.id]?.texts ?? size.safe;
  if (own) return own;
  const isUpright =
    size.kind === "story" &&
    size.width / size.height === SCREEN.width / SCREEN.height;
  const share = isUpright ? FREE : size.isRound && ROUND;
  if (!share) return wholeOf(size);
  return {
    x: share.x * size.width,
    y: share.y * size.height,
    width: share.width * size.width,
    height: share.height * size.height,
  };
};

/** Puts the texts of a template into an area of any shape. */
export const placeTexts = (
  { texts }: Pick<Template, "texts">,
  area: Rect,
): TextMark[] => {
  const unit = unitOf(area);
  return texts.map(({ down, across = 0, ...text }, index) => ({
    bold: true,
    ground: "none",
    groundColor: "#000000",
    ...text,
    kind: "text",
    id: index + 1,
    align: "center",
    angle: 0,
    size: text.size * unit,
    x:
      area.x +
      area.width * (0.5 + (area.width > area.height ? across / 100 : 0)),
    y: area.y + area.height / 2 + down * unit,
  }));
};

/** Moves texts to an area of another shape. They keep their distance from the middle where there is room. */
export const refitTexts = (
  marks: readonly Mark[],
  from: Rect,
  to: Rect,
): TextMark[] => {
  const scale = unitOf(to) / unitOf(from);
  /** Places a middle along one side, not too close to the edge. */
  const along = (at: number, side: "x" | "y", length: "width" | "height") => {
    const most = to[length] * 0.42;
    const away = (at - from[side] - from[length] / 2) * scale;
    return to[side] + to[length] / 2 + Math.min(most, Math.max(-most, away));
  };
  return marks.flatMap((mark) =>
    mark.kind === "text"
      ? [
          {
            ...mark,
            size: mark.size * scale,
            x: along(mark.x, "x", "width"),
            y: along(mark.y, "y", "height"),
          },
        ]
      : [],
  );
};
