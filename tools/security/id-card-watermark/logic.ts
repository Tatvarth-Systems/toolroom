export type Colour = "grey" | "red" | "blue";
export type Strength = "light" | "medium" | "strong";
export type Size = "small" | "medium" | "large";

export type Mark = {
  text: string;
  colour: Colour;
  strength: Strength;
  size: Size;
};

export const COLOURS: Record<Colour, string> = {
  grey: "#333333",
  red: "#c00000",
  blue: "#0b3d91",
};
export const ALPHA: Record<Strength, number> = {
  light: 0.22,
  medium: 0.38,
  strong: 0.6,
};
/** Height of the letters as a share of the picture's shorter side. */
const LETTERS: Record<Size, number> = {
  small: 0.035,
  medium: 0.05,
  large: 0.075,
};

/** Writes the line for the watermark, such as "Only for rental agreement, ABC Homes · 23 Dec 2026". */
export const markText = (purpose: string, date?: string): string => {
  const text = purpose.trim().replace(/\s+/g, " ");
  if (!text) return "";
  return [/^only\b/i.test(text) ? text : `Only for ${text}`, date]
    .filter(Boolean)
    .join(" · ");
};

/** Returns where each copy of the text starts, around the centre, so that rows cover a picture turned by any angle. */
export const tile = (
  width: number,
  height: number,
  textWidth: number,
  letters: number,
): { x: number; y: number }[] => {
  const reach = Math.hypot(width, height) / 2;
  const across = textWidth + letters * 2;
  const down = letters * 3;
  const rows = Math.ceil(reach / down);
  const places: { x: number; y: number }[] = [];
  for (let row = -rows; row <= rows; row++)
    // Every other row is shifted, so the gaps don't line up.
    for (let x = -reach - (row % 2 ? across / 2 : 0); x < reach; x += across)
      places.push({ x, y: row * down });
  return places;
};

/** Writes the text all over a canvas, slanted and see-through. */
export const paintMark = (
  context: CanvasRenderingContext2D,
  { text, colour, strength, size }: Mark,
): void => {
  if (!text) return;
  const { width, height } = context.canvas;
  const letters = Math.max(8, Math.min(width, height) * LETTERS[size]);
  context.save();
  context.font = `600 ${letters}px sans-serif`;
  context.textBaseline = "middle";
  context.globalAlpha = ALPHA[strength];
  context.fillStyle = COLOURS[colour];
  // A thin light edge keeps the text readable on dark parts.
  context.strokeStyle = "#ffffff";
  context.lineWidth = letters / 12;
  context.lineJoin = "round";
  context.translate(width / 2, height / 2);
  context.rotate(-Math.PI / 6);
  const places = tile(width, height, context.measureText(text).width, letters);
  for (const { x, y } of places) {
    context.strokeText(text, x, y);
    context.fillText(text, x, y);
  }
  context.restore();
};
