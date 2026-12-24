import { fillLinear } from "@/tools/design/_kit/gradient-canvas";
import { paintTile } from "@/tools/image/_kit/paint-tiles";
import type { Size } from "@/tools/image/_kit/size-plan";
import { coverRect } from "@/tools/image/_kit/tiles";

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** What lies behind the text of a design. */
export type Ground =
  | { kind: "color"; color: string }
  | { kind: "gradient"; from: string; to: string; angle: number }
  | {
      kind: "photo";
      /** Which part shows, from 0 to 1 in each direction, and how much closer. */
      view: { x: number; y: number; zoom: number };
      /** Percent of black over the photo, which keeps white text readable. */
      dark: number;
    };

/** Fills a canvas with the background. The photo may be a smaller version of the real one. */
export const paintGround = (
  context: Context,
  size: Size,
  ground: Ground,
  photo?: { bitmap: ImageBitmap; real: Size },
): void => {
  const { width, height } = size;
  if (ground.kind === "gradient")
    return fillLinear(context, width, height, ground.angle, [
      { color: ground.from, at: 0 },
      { color: ground.to, at: 100 },
    ]);
  // White shines through a photo with see-through parts, and stands in while there is none.
  context.fillStyle = ground.kind === "color" ? ground.color : "#ffffff";
  context.fillRect(0, 0, width, height);
  if (ground.kind !== "photo" || !photo) return;
  paintTile(context, photo.bitmap, photo.real, {
    source: 0,
    from: coverRect(photo.real, size, ground.view),
    to: { x: 0, y: 0, width, height },
  });
  context.fillStyle = `rgb(0 0 0 / ${ground.dark / 100})`;
  context.fillRect(0, 0, width, height);
};
