import type { Rect } from "@/tools/image/_kit/size-plan";

import { makeThumbnails } from "../_kit/thumbnails";
import { areaInside } from "./bars";

/** Pictures that are compared. */
const SHOTS = 12;

/** Height of the pictures; large enough to find a bar to about the exact line. */
const HEIGHT = 540;

/** Looks for black bars around a video. Gives the area inside in pixels of the video, or nothing. */
export const findBars = async ({
  file,
  height,
}: {
  file: File;
  /** Height of the video as people see it. */
  height: number;
}): Promise<Rect | null> => {
  const pictures = await makeThumbnails({
    file,
    count: SHOTS,
    height: Math.min(HEIGHT, height),
  });
  if (!pictures.length) return null;
  const [{ width, height: small }] = pictures;
  const context = new OffscreenCanvas(width, small).getContext("2d", {
    willReadFrequently: true,
  })!;
  const area = areaInside(
    pictures.map((picture) => {
      context.drawImage(picture, 0, 0);
      return context.getImageData(0, 0, width, small).data;
    }),
    { width, height: small },
  );
  if (!area || (area.width === width && area.height === small)) return null;
  const scale = height / small;
  // One dot further in on each side that has a bar, because its edge is soft.
  const [left, top] = [area.x && area.x + 1, area.y && area.y + 1];
  const right = area.x + area.width;
  const bottom = area.y + area.height;
  return {
    x: left * scale,
    y: top * scale,
    width: ((right < width ? right - 1 : right) - left) * scale,
    height: ((bottom < small ? bottom - 1 : bottom) - top) * scale,
  };
};
