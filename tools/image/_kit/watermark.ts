import { cssFont, installFace, type FontName } from "@/tools/pdf/_marks/fonts";

import { makeCanvas } from "./canvas";
import { Problem } from "./problems";
import type { Size } from "./size-plan";
import { planWatermark, type MarkLayout } from "./watermark-plan";

export type Watermark = MarkLayout & {
  /** From 0 to 100. */
  opacity: number;
  content:
    | {
        kind: "text";
        text: string;
        font: FontName;
        bold: boolean;
        color: string;
        /** Adds a thin edge that keeps the text readable on any ground. */
        edge: boolean;
      }
    /** A picture as a data: address, small enough to be sent along with every job. */
    | { kind: "logo"; data: string };
};

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Tells whether a color is closer to white than to black. */
export const isLight = (hex: string): boolean => {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 140;
};

/** Reads a picture from a data: address, which can't be fetched under the security policy. */
const readData = async (address: string): Promise<ImageBitmap> => {
  const [head, body] = address.split(",");
  const bytes = Uint8Array.from(atob(body), (letter) => letter.charCodeAt(0));
  return createImageBitmap(
    new Blob([bytes], { type: head.slice(5).split(";")[0] }),
  ).catch(() => {
    throw new Problem("The logo couldn't be opened.");
  });
};

/** Letter height at which text is measured. */
const SAMPLE = 100;

/** Writes the text of a watermark at the size it will have. */
const writeText = async (
  content: Extract<Watermark["content"], { kind: "text" }>,
  plan: (ratio: number) => ReturnType<typeof planWatermark>,
) => {
  const face = { font: content.font, bold: content.bold };
  // Without the font, the one that stands in for it is used.
  await installFace(face).catch(() => undefined);
  const { context: ruler } = makeCanvas({ width: 1, height: 1 });
  ruler.font = cssFont(face, SAMPLE);
  const box = ruler.measureText(content.text);
  const [up, down] = [
    Math.max(box.actualBoundingBoxAscent, SAMPLE * 0.7),
    Math.max(box.actualBoundingBoxDescent, SAMPLE * 0.1),
  ];
  const pad = SAMPLE * 0.12;
  const wide =
    Math.max(box.width, box.actualBoundingBoxRight) +
    Math.max(0, box.actualBoundingBoxLeft) +
    2 * pad;
  const tall = up + down + 2 * pad;
  const { mark, centers } = plan(wide / tall);
  const { canvas, context } = makeCanvas({
    width: Math.max(1, Math.ceil(mark.width)),
    height: Math.max(1, Math.ceil(mark.height)),
  });
  context.scale(mark.width / wide, mark.width / wide);
  context.font = cssFont(face, SAMPLE);
  const x = pad + Math.max(0, box.actualBoundingBoxLeft);
  if (content.edge) {
    context.strokeStyle = isLight(content.color) ? "#000000" : "#ffffff";
    context.lineWidth = SAMPLE * 0.07;
    context.lineJoin = "round";
    context.strokeText(content.text, x, pad + up);
  }
  context.fillStyle = content.color;
  context.fillText(content.text, x, pad + up);
  return { stamp: canvas, mark, centers };
};

/** Puts a text or a logo on a picture, once or all over. */
export const paintWatermark = async (
  context: Context,
  size: Size,
  { content, opacity, angle, ...layout }: Watermark,
): Promise<void> => {
  /** Places something of a shape on this picture. */
  const plan = (ratio: number) =>
    planWatermark(size, ratio, { ...layout, angle });
  if (content.kind === "text" && !content.text.trim()) return;
  const logo =
    content.kind === "logo" ? await readData(content.data) : undefined;
  const { stamp, mark, centers } = logo
    ? { stamp: logo, ...plan(logo.width / logo.height) }
    : await writeText(
        content as Extract<Watermark["content"], { kind: "text" }>,
        plan,
      );
  context.save();
  context.globalAlpha = opacity / 100;
  context.imageSmoothingQuality = "high";
  for (const { x, y } of centers) {
    context.save();
    context.translate(x, y);
    context.rotate((angle * Math.PI) / 180);
    context.drawImage(
      stamp,
      -mark.width / 2,
      -mark.height / 2,
      mark.width,
      mark.height,
    );
    context.restore();
  }
  context.restore();
  logo?.close();
};
