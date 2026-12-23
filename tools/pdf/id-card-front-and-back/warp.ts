export type Point = { x: number; y: number };

/** The corners of a card in a photo, as shares of its width and height: top left, top right, bottom right, bottom left. */
export type Corners = readonly [Point, Point, Point, Point];

type Picture = { data: Uint8ClampedArray; width: number; height: number };

/** Works out how a flat rectangle, one by one large, is seen when its corners are at these places. */
export const findView = ([a, b, c, d]: Corners): ((
  u: number,
  v: number,
) => Point) => {
  // The usual way to map a square onto any four-sided shape, as a camera does.
  const [dx1, dx2, dx3] = [b.x - c.x, d.x - c.x, a.x - b.x + c.x - d.x];
  const [dy1, dy2, dy3] = [b.y - c.y, d.y - c.y, a.y - b.y + c.y - d.y];
  const whole = dx1 * dy2 - dx2 * dy1;
  const g = whole ? (dx3 * dy2 - dx2 * dy3) / whole : 0;
  const h = whole ? (dx1 * dy3 - dx3 * dy1) / whole : 0;
  return (u, v) => {
    const depth = g * u + h * v + 1;
    return {
      x: ((b.x - a.x + g * b.x) * u + (d.x - a.x + h * d.x) * v + a.x) / depth,
      y: ((b.y - a.y + g * b.y) * u + (d.y - a.y + h * d.y) * v + a.y) / depth,
    };
  };
};

/** Whether the corners go around a shape that a camera could see: no dents, and not crossed. */
export const isUsable = (corners: Corners): boolean =>
  corners.every((corner, index) => {
    const next = corners[(index + 1) % 4];
    const after = corners[(index + 2) % 4];
    return (
      (next.x - corner.x) * (after.y - next.y) -
        (next.y - corner.y) * (after.x - next.x) >
      0.0005
    );
  });

/** Cuts a card out of a photo and straightens it, as if it had been scanned. */
export const straighten = (
  { data, width, height }: Picture,
  corners: Corners,
  [outWidth, outHeight]: readonly [number, number],
): Uint8ClampedArray<ArrayBuffer> => {
  const view = findView(corners);
  const result = new Uint8ClampedArray(outWidth * outHeight * 4);
  const [a, b, , d] = corners;
  // Large photos are looked at in several places for each dot, or fine print would get ragged.
  const shrink = Math.max(
    Math.hypot((b.x - a.x) * width, (b.y - a.y) * height) / outWidth,
    Math.hypot((d.x - a.x) * width, (d.y - a.y) * height) / outHeight,
  );
  const looks = Math.min(4, Math.max(1, Math.round(shrink)));
  for (let row = 0; row < outHeight; row += 1)
    for (let column = 0; column < outWidth; column += 1) {
      let [red, green, blue] = [0, 0, 0];
      for (let look = 0; look < looks * looks; look += 1) {
        const point = view(
          (column + ((look % looks) + 0.5) / looks) / outWidth,
          (row + (Math.floor(look / looks) + 0.5) / looks) / outHeight,
        );
        const x = Math.min(width - 1, Math.max(0, point.x * width - 0.5));
        const y = Math.min(height - 1, Math.max(0, point.y * height - 0.5));
        const [x0, y0] = [Math.floor(x), Math.floor(y)];
        const right = x0 + 1 < width ? 4 : 0;
        const below = y0 + 1 < height ? width * 4 : 0;
        const at = (y0 * width + x0) * 4;
        const [fx, fy] = [x - x0, y - y0];
        const shares = [
          (1 - fx) * (1 - fy),
          fx * (1 - fy),
          (1 - fx) * fy,
          fx * fy,
        ];
        const places = [at, at + right, at + below, at + right + below];
        for (let near = 0; near < 4; near += 1) {
          red += data[places[near]] * shares[near];
          green += data[places[near] + 1] * shares[near];
          blue += data[places[near] + 2] * shares[near];
        }
      }
      const to = (row * outWidth + column) * 4;
      const all = looks * looks;
      result[to] = red / all;
      result[to + 1] = green / all;
      result[to + 2] = blue / all;
      result[to + 3] = 255;
    }
  return result;
};
