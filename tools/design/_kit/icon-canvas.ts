import { readFileText } from "@/tools/data/_table/decode";
import { openPhoto, type Photo } from "@/tools/security/_kit/photo";

import { exactSvgUrl, loadSvg } from "./draw-svg";
import { reachOf } from "./icon-files";
import { resizeSvg, svgSize } from "./svg";

export type IconShape = "square" | "rounded" | "circle";

export type IconLook = {
  art: HTMLCanvasElement;
  /** Longer side of the picture as a share of the icon. */
  scale: number;
  /** Color behind the picture, or none for a see-through icon. */
  background?: string;
  shape: IconShape;
};

/** Pixels on the longer side of drawings that have no size of their own. */
const DETAIL = 1024;

/** Makes a canvas with its context. */
const blank = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d")!;
  context.imageSmoothingQuality = "high";
  return { canvas, context };
};

/** Opens a logo. Unlike a photo, it may also be an SVG. */
export const openLogo = async (file: File): Promise<Photo> => {
  if (file.type !== "image/svg+xml" && !/\.svg$/i.test(file.name))
    return openPhoto(file);
  const { text } = await readFileText(file);
  const size = svgSize(text);
  if (!size) throw new Error("This file doesn't contain an SVG picture.");
  const scale = DETAIL / Math.max(size.width, size.height);
  const { canvas, context } = blank(size.width * scale, size.height * scale);
  const image = await loadSvg(resizeSvg(text, canvas), exactSvgUrl);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return {
    canvas,
    name: file.name.replace(/\.[^.]+$/, "") || "logo",
    isPhoto: false,
    reduced: false,
  };
};

/** Draws a white leaf, so that icon tools have something to show at once. */
export const drawLeaf = (): HTMLCanvasElement => {
  const { canvas, context } = blank(DETAIL, DETAIL);
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.moveTo(900, 120);
  context.bezierCurveTo(420, 110, 150, 330, 170, 660);
  context.bezierCurveTo(175, 740, 200, 800, 240, 850);
  context.bezierCurveTo(560, 900, 900, 680, 900, 120);
  context.fill();
  // The vein is cut out, which shows the color behind.
  context.globalCompositeOperation = "destination-out";
  context.lineWidth = 44;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(150, 960);
  context.quadraticCurveTo(320, 600, 660, 360);
  context.stroke();
  return canvas;
};

/** Draws letters or an emoji as large as the canvas, without the empty space around them. */
export const drawText = (
  text: string,
  font: { stack: string; weight: number; color: string },
): HTMLCanvasElement => {
  const style = `${font.weight} 400px ${font.stack}`;
  const ruler = blank(1, 1).context;
  ruler.font = style;
  const ink = ruler.measureText(text);
  const width = ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight;
  const height = ink.actualBoundingBoxAscent + ink.actualBoundingBoxDescent;
  // Two pixels of room keep the soft edges of the letters.
  const { canvas, context } = blank(width + 4, height + 4);
  context.font = style;
  context.fillStyle = font.color;
  context.fillText(
    text,
    ink.actualBoundingBoxLeft + 2,
    ink.actualBoundingBoxAscent + 2,
  );
  return canvas;
};

/** Makes a picture smaller in steps of a half, since one large step skips pixels in some browsers. */
const shrinkTo = (
  source: HTMLCanvasElement,
  longest: number,
): HTMLCanvasElement => {
  let current = source;
  while (Math.max(current.width, current.height) > longest * 2) {
    const { canvas, context } = blank(current.width / 2, current.height / 2);
    context.drawImage(current, 0, 0, canvas.width, canvas.height);
    current = canvas;
  }
  return current;
};

/** Draws an icon at one size. */
export const drawIcon = (
  { art, scale, background, shape }: IconLook,
  size: number,
): HTMLCanvasElement => {
  const { canvas, context } = blank(size, size);
  if (shape !== "square") {
    context.beginPath();
    context.roundRect(
      0,
      0,
      size,
      size,
      size * (shape === "circle" ? 0.5 : 0.22),
    );
    context.clip();
  }
  if (background) {
    context.fillStyle = background;
    context.fillRect(0, 0, size, size);
  }
  const longest = size * scale;
  const factor = longest / Math.max(art.width, art.height);
  const [width, height] = [art.width * factor, art.height * factor];
  context.drawImage(
    shrinkTo(art, longest),
    (size - width) / 2,
    (size - height) / 2,
    width,
    height,
  );
  return canvas;
};

/** Returns the pixels of a canvas. */
export const pixelsOf = (canvas: HTMLCanvasElement): Uint8ClampedArray =>
  canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;

/** Returns how far a picture reaches from its center, see reachOf. */
export const reachOfCanvas = (art: HTMLCanvasElement): number => {
  const small = shrinkTo(art, 128);
  return reachOf(pixelsOf(small), small.width, small.height);
};

/** Writes a canvas as a PNG file. */
export const pngOf = (canvas: HTMLCanvasElement): Promise<Uint8Array> =>
  new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? blob.arrayBuffer().then((data) => resolve(new Uint8Array(data)))
          : reject(new Error("The picture couldn't be saved.")),
      "image/png",
    ),
  );
