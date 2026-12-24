export type CanvasStop = { color: string; at: number };

/** Adds stops, given in percent, to a canvas gradient. */
const addStops = (gradient: CanvasGradient, stops: readonly CanvasStop[]) =>
  stops.forEach(({ color, at }) => gradient.addColorStop(at / 100, color));

type AnyContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Fills the canvas like CSS `linear-gradient`, where 0° points up and the corners get the end colors. */
export const fillLinear = (
  context: AnyContext,
  width: number,
  height: number,
  angle: number,
  stops: readonly CanvasStop[],
) => {
  const radians = (angle * Math.PI) / 180;
  const [x, y] = [Math.sin(radians), -Math.cos(radians)];
  const half = (Math.abs(width * x) + Math.abs(height * y)) / 2;
  const gradient = context.createLinearGradient(
    width / 2 - x * half,
    height / 2 - y * half,
    width / 2 + x * half,
    height / 2 + y * half,
  );
  addStops(gradient, stops);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
};

/** Fills the canvas like CSS `radial-gradient`, which reaches the farthest corner. The center is in percent. */
export const fillRadial = (
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  center: { x: number; y: number },
  stops: readonly CanvasStop[],
  circle = false,
) => {
  const [cx, cy] = [(center.x / 100) * width, (center.y / 100) * height];
  const [far, tall] = [Math.max(cx, width - cx), Math.max(cy, height - cy)];
  // An ellipse through the corner keeps the proportions of one through the farthest sides.
  const radius = circle ? Math.hypot(far, tall) : far * Math.SQRT2;
  const squash = circle ? 1 : tall / far;
  const gradient = context.createRadialGradient(0, 0, 0, 0, 0, radius);
  addStops(gradient, stops);
  context.save();
  context.translate(cx, cy);
  context.scale(1, squash);
  context.fillStyle = gradient;
  context.fillRect(-cx, -cy / squash, width, height / squash);
  context.restore();
};

/** Fills the canvas like CSS `conic-gradient`, where 0° points up. */
export const fillConic = (
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  angle: number,
  center: { x: number; y: number },
  stops: readonly CanvasStop[],
) => {
  const gradient = context.createConicGradient(
    ((angle - 90) * Math.PI) / 180,
    (center.x / 100) * width,
    (center.y / 100) * height,
  );
  addStops(gradient, stops);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
};
