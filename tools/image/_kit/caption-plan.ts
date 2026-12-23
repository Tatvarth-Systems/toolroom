import { centerCrop, wholeOf, type Rect, type Size } from "./size-plan";

export type CaptionPlan = {
  /** The whole new picture. */
  size: Size;
  /** Part of the photo that is used. */
  from: Rect;
  /** Where the photo goes. */
  photo: Rect;
  /** The strip with the text. */
  strip: Rect;
};

/** Places a strip for text under a photo, or over its lower edge. A shape, as width divided by height, makes the whole picture that shape. */
export const planCaption = (
  source: Size,
  {
    share,
    place,
    ratio,
  }: {
    /** Height of the strip as a share of the whole picture. */
    share: number;
    place: "below" | "over";
    ratio?: number;
  },
): CaptionPlan => {
  const inner = place === "below" ? 1 - share : 1;
  const from = ratio ? centerCrop(source, ratio / inner) : wholeOf(source);
  const { width } = from;
  const height = Math.round(from.height / inner);
  const strip = Math.max(1, Math.round(height * share));
  const photo = place === "below" ? height - strip : height;
  return {
    size: { width, height },
    from,
    photo: { x: 0, y: 0, width, height: photo },
    strip: { x: 0, y: height - strip, width, height: strip },
  };
};

/** Finds the largest text height at which every line fits into the strip; `widest` is the width of the longest line at a height of 1. */
export const fitText = (strip: Size, lines: number, widest: number): number =>
  Math.min(
    (strip.height * 0.86) / (lines * 1.22),
    (strip.width * 0.92) / Math.max(widest, 0.01),
  );

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

export type DateStyle = "dashes" | "slashes" | "words";

/** Writes a date of the form YYYY-MM-DD with the day first. Gives nothing for a blank one. */
export const writeDate = (date: string, style: DateStyle): string => {
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return "";
  if (style === "words")
    return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
  return [day, month, year].join(style === "dashes" ? "-" : "/");
};
