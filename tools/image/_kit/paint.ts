import {
  tiltedSize,
  turnedSize,
  type Rect,
  type Size,
  type SizePlan,
  type Turn,
} from "./size-plan";

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
type Picture = CanvasImageSource & Size;

/** How a picture is turned before anything else happens to it. */
export type Pose = { turn: Turn; tilt: number };

/** Gives the size of a picture once it is turned and its tilted edges are cut off. */
export const posedSize = (source: Size, { turn, tilt }: Pose): Size =>
  tiltedSize(turnedSize(source, turn), tilt);

/**
 * Draws a picture turned, tilted, cropped and scaled in one go, so that it is resampled only once.
 * `source` is its real size, which may differ from the size of the drawing it is given as.
 */
export const paintPicture = (
  context: Context,
  picture: Picture,
  source: Size,
  { turn, tilt }: Pose,
  { from, to }: Pick<SizePlan, "from" | "to">,
): void => {
  const posed = posedSize(source, { turn, tilt });
  context.save();
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.beginPath();
  context.rect(to.x, to.y, to.width, to.height);
  context.clip();
  context.translate(to.x, to.y);
  context.scale(to.width / from.width, to.height / from.height);
  context.translate(posed.width / 2 - from.x, posed.height / 2 - from.y);
  context.rotate((tilt * Math.PI) / 180);
  if (turn.mirror) context.scale(-1, 1);
  context.rotate((turn.quarters * Math.PI) / 2);
  context.drawImage(
    picture,
    -source.width / 2,
    -source.height / 2,
    source.width,
    source.height,
  );
  context.restore();
};

/** Moves an area to the pixels of a larger or smaller version of the same picture. */
export const scaleRect = (rect: Rect, scale: number): Rect => ({
  x: rect.x * scale,
  y: rect.y * scale,
  width: rect.width * scale,
  height: rect.height * scale,
});
