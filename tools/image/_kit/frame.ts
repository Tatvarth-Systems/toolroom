import type { Rect, Size } from "./size-plan";

/** A border around a picture. Lengths are in percent of its shorter side. */
export type Frame = {
  width: number;
  color: string;
  /** More room at the bottom, like on an instant photo. */
  bottom: number;
  /** A second, thinner border between the first and the picture. */
  line: number;
  lineColor: string;
  /** Rounding of the corners of the picture. */
  round: number;
};

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Works out the size with the border and where picture and line lie. */
export const planFrame = (
  picture: Size,
  { width, bottom, line, round }: Frame,
): { size: Size; picture: Rect; line: Rect; radius: number } => {
  const unit = Math.min(picture.width, picture.height) / 100;
  // A border that was asked for never disappears on a small picture.
  const [outer, inner] = [width, line].map((share) =>
    share ? Math.max(1, Math.round(share * unit)) : 0,
  );
  const edge = outer + inner;
  return {
    size: {
      width: picture.width + 2 * edge,
      height: picture.height + 2 * edge + Math.round(bottom * unit),
    },
    // A canvas keeps its size in getters, which a spread would leave out.
    picture: {
      x: edge,
      y: edge,
      width: picture.width,
      height: picture.height,
    },
    line: {
      x: outer,
      y: outer,
      width: picture.width + 2 * inner,
      height: picture.height + 2 * inner,
    },
    radius: round * unit,
  };
};

/** Draws a border and the picture inside of it. */
export const paintFrame = (
  context: Context,
  source: CanvasImageSource & Size,
  frame: Frame,
): void => {
  const { size, picture, line, radius } = planFrame(source, frame);
  context.fillStyle = frame.color;
  context.fillRect(0, 0, size.width, size.height);
  if (frame.line) {
    context.fillStyle = frame.lineColor;
    context.beginPath();
    context.roundRect(
      line.x,
      line.y,
      line.width,
      line.height,
      radius && radius + picture.x - line.x,
    );
    context.fill();
  }
  context.save();
  context.beginPath();
  context.roundRect(
    picture.x,
    picture.y,
    picture.width,
    picture.height,
    radius,
  );
  context.clip();
  context.drawImage(source, picture.x, picture.y);
  context.restore();
};

/** Rounded corners up to a full circle, with a ring if wanted. */
export type Shape = {
  /** From 0 to 100, where 100 turns a square into a circle. */
  round: number;
  /** Thickness of the ring in percent of the shorter side. */
  ring: number;
  ringColor: string;
};

/** Cuts a picture to a shape and leaves the rest see-through. */
export const paintShape = (
  context: Context,
  source: CanvasImageSource & Size,
  { round, ring, ringColor }: Shape,
): void => {
  const { width, height } = source;
  const short = Math.min(width, height);
  const radius = ((short / 2) * round) / 100;
  const thick = (short * ring) / 100;
  /** Draws the outline, a bit further in. */
  const outline = (inset: number) => {
    context.beginPath();
    context.roundRect(
      inset,
      inset,
      width - 2 * inset,
      height - 2 * inset,
      Math.max(0, radius - inset),
    );
  };
  context.save();
  outline(0);
  context.fillStyle = ringColor;
  if (thick) context.fill();
  // The picture reaches a little under the ring, so that no gap shines through.
  outline(thick && Math.max(0, thick - 1));
  context.clip();
  context.drawImage(source, 0, 0);
  context.restore();
  if (!thick) return;
  outline(thick / 2);
  context.lineWidth = thick;
  context.strokeStyle = ringColor;
  context.stroke();
};
