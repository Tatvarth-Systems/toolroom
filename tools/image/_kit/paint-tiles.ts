import { shrinkInSteps } from "./canvas";
import type { Size } from "./size-plan";
import type { Tile } from "./tiles";

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Draws one tile. The picture may be a smaller version than the real one, whose size the tile refers to. */
export const paintTile = (
  context: Context,
  picture: ImageBitmap,
  real: Size,
  { from, to }: Tile,
  round = 0,
): void => {
  const smaller = picture.width / real.width;
  const drawn = shrinkInSteps(
    picture,
    Math.max(to.width / from.width, to.height / from.height) / smaller,
  );
  const [across, down] = [drawn.width / real.width, drawn.height / real.height];
  context.save();
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  if (round) {
    context.beginPath();
    context.roundRect(
      to.x,
      to.y,
      to.width,
      to.height,
      Math.min(round, to.width / 2, to.height / 2),
    );
    context.clip();
  }
  context.drawImage(
    drawn,
    from.x * across,
    from.y * down,
    from.width * across,
    from.height * down,
    to.x,
    to.y,
    to.width,
    to.height,
  );
  context.restore();
};
