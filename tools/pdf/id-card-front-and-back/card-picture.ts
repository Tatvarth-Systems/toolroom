import { isUsable, straighten, type Corners } from "./warp";

/** One side of a card: the photo it is on and where its corners are. */
export type CardSide = {
  name: string;
  canvas: HTMLCanvasElement;
  corners: Corners;
};

/** Corners a little inside the edge of a photo, to start from. */
export const START: Corners = [
  { x: 0.06, y: 0.06 },
  { x: 0.94, y: 0.06 },
  { x: 0.94, y: 0.94 },
  { x: 0.06, y: 0.94 },
];

/** Makes a new canvas. */
export const makeCanvas = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  if (!pen) throw new Error("This device ran out of memory.");
  return { canvas, pen };
};

/** Turns a photo clockwise by a quarter. */
export const turnPhoto = (source: HTMLCanvasElement): HTMLCanvasElement => {
  const { canvas, pen } = makeCanvas(source.height, source.width);
  pen.translate(canvas.width, 0);
  pen.rotate(Math.PI / 2);
  pen.drawImage(source, 0, 0);
  return canvas;
};

/** Longest side of the copy that previews are cut from. */
const SMALL = 1400;

/** Small copies of photos, so that a preview doesn't read millions of pixels each time a corner moves. */
const copies = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();

/** Gives a side with a smaller copy of its photo, for previews. */
export const forPreview = (side: CardSide): CardSide => {
  const { canvas } = side;
  const scale = SMALL / Math.max(canvas.width, canvas.height);
  if (scale >= 1) return side;
  let copy = copies.get(canvas);
  if (!copy) {
    const made = makeCanvas(canvas.width * scale, canvas.height * scale);
    made.pen.imageSmoothingQuality = "high";
    made.pen.drawImage(canvas, 0, 0, made.canvas.width, made.canvas.height);
    copy = made.canvas;
    copies.set(canvas, copy);
  }
  return { ...side, canvas: copy };
};

/** Cuts the card out of its photo at a given width in pixels. Undefined when the corners cross. */
export const cutCard = (
  { canvas, corners }: CardSide,
  { width, height }: { width: number; height: number },
  pixels: number,
): HTMLCanvasElement | undefined => {
  if (!isUsable(corners)) return undefined;
  const source = canvas
    .getContext("2d", { willReadFrequently: true })
    ?.getImageData(0, 0, canvas.width, canvas.height);
  if (!source) return undefined;
  const made = makeCanvas(pixels, (pixels * height) / width);
  const size = [made.canvas.width, made.canvas.height] as const;
  made.pen.putImageData(
    new ImageData(straighten(source, corners, size), ...size),
    0,
    0,
  );
  return made.canvas;
};

/** Draws a made-up card lying crooked on a table, as a phone would see it. */
export const drawSampleSide = (isBack: boolean): CardSide => {
  const { canvas, pen } = makeCanvas(1600, 1200);
  const wood = pen.createLinearGradient(0, 0, 1600, 1200);
  wood.addColorStop(0, "#8a6a4f");
  wood.addColorStop(1, "#5f4633");
  pen.fillStyle = wood;
  pen.fillRect(0, 0, 1600, 1200);
  const angle = isBack ? 0.06 : -0.08;
  const [width, height] = [1180, 744];
  pen.translate(800, 600);
  pen.rotate(angle);
  pen.shadowColor = "rgb(0 0 0 / 0.5)";
  pen.shadowBlur = 40;
  pen.fillStyle = isBack ? "#eef3f8" : "#e6eef7";
  pen.fillRect(-width / 2, -height / 2, width, height);
  pen.shadowColor = "transparent";
  pen.fillStyle = "#1d4f91";
  pen.fillRect(-width / 2, -height / 2, width, 120);
  pen.fillStyle = "#fff";
  pen.font = "600 54px sans-serif";
  pen.fillText("SAMPLE CARD", -width / 2 + 40, -height / 2 + 80);
  pen.fillStyle = "#222";
  pen.font = "36px sans-serif";
  if (isBack) {
    pen.fillText("Back side", -540, -160);
    pen.fillText("This card is made up and proves nothing.", -540, -90);
    pen.fillText("12 Example Street, Sample City", -540, -30);
    pen.fillStyle = "#333";
    for (let bar = 0; bar < 60; bar += 1)
      pen.fillRect(-540 + bar * 14, 130, 4 + ((bar * 7) % 8), 150);
  } else {
    pen.fillStyle = "#b8c7d9";
    pen.fillRect(-540, -180, 270, 340);
    pen.fillStyle = "#7f95ad";
    pen.beginPath();
    pen.arc(-405, -60, 70, 0, Math.PI * 2);
    pen.ellipse(-405, 160, 120, 130, 0, Math.PI, 0);
    pen.fill();
    pen.fillStyle = "#222";
    [
      "Name",
      "A. Sample",
      "Born",
      "1 January 2000",
      "Number",
      "0000 0000 0000",
    ].forEach((text, row) => {
      pen.font = row % 2 ? "600 44px sans-serif" : "28px sans-serif";
      pen.fillText(text, -210, -140 + row * 58);
    });
  }
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([x, y]) => {
    const [px, py] = [(x * width) / 2, (y * height) / 2];
    return {
      x: (800 + px * cos - py * sin) / 1600,
      y: (600 + px * sin + py * cos) / 1200,
    };
  }) as unknown as Corners;
  return {
    name: isBack ? "sample-back.jpg" : "sample-front.jpg",
    canvas,
    corners,
  };
};
