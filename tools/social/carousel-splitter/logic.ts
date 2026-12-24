import type { Size } from "@/tools/image/_kit/size-plan";

/** Most pictures in one Instagram post. https://help.instagram.com/269314186824048 */
export const MOST_SLIDES = 20;

export const SLIDES = [
  { value: "4:5", label: "Portrait, 4:5", width: 1080, height: 1350 },
  { value: "3:4", label: "Tall, 3:4", width: 1080, height: 1440 },
  { value: "1:1", label: "Square", width: 1080, height: 1080 },
  { value: "9:16", label: "Full screen, 9:16", width: 1080, height: 1920 },
] as const satisfies readonly (Size & { value: string; label: string })[];

export type SlideShape = (typeof SLIDES)[number]["value"];

/** Finds how many slides use the most of a picture. */
export const bestCount = (picture: Size, slide: Size): number => {
  const fits = picture.width / picture.height / (slide.width / slide.height);
  /** Gives the share of the picture that is left with a number of slides. */
  const kept = (count: number) => Math.min(fits / count, count / fits);
  const down = Math.min(MOST_SLIDES, Math.max(2, Math.floor(fits)));
  return down < MOST_SLIDES && kept(down + 1) > kept(down) ? down + 1 : down;
};
