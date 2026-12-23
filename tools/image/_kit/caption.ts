import { makeCanvas } from "./canvas";
import { fitText, planCaption } from "./caption-plan";
import { makeFromBitmap, type Made, type Recipe } from "./make";
import { decodePicture } from "./open";
import { scaleSize } from "./size-plan";

/** Longest side worked with; ID photos are far smaller in the end. */
const LONGEST = 3000;

/** Writes lines of text on a strip under a photo or over its lower edge. */
export const makeCaption = async ({
  file,
  page,
  recipe,
  lines,
  ...options
}: {
  file: Blob;
  page?: number;
  recipe: Recipe;
  lines: readonly string[];
  share: number;
  place: "below" | "over";
  ratio?: number;
}): Promise<Made> => {
  const { bitmap } = await decodePicture(file, page);
  try {
    const plan = planCaption(bitmap, options);
    const scale = Math.min(
      1,
      LONGEST / Math.max(plan.size.width, plan.size.height),
    );
    const { canvas, context } = makeCanvas(scaleSize(plan.size, scale));
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.scale(
      canvas.width / plan.size.width,
      canvas.height / plan.size.height,
    );
    const { from, photo, strip } = plan;
    context.drawImage(
      bitmap,
      from.x,
      from.y,
      from.width,
      from.height,
      photo.x,
      photo.y,
      photo.width,
      photo.height,
    );
    context.fillRect(strip.x, strip.y, strip.width, strip.height);
    /** Picks the typeface at a height. */
    const font = (height: number) => `600 ${height}px Arial, sans-serif`;
    context.font = font(100);
    const widest =
      Math.max(...lines.map((line) => context.measureText(line).width)) / 100;
    const height = fitText(strip, lines.length, widest);
    context.font = font(height);
    context.fillStyle = "#000000";
    context.textAlign = "center";
    context.textBaseline = "middle";
    const step = height * 1.22;
    lines.forEach((line, index) =>
      context.fillText(
        line,
        strip.x + strip.width / 2,
        strip.y + strip.height / 2 + (index - (lines.length - 1) / 2) * step,
      ),
    );
    return await makeFromBitmap({
      bitmap: canvas.transferToImageBitmap(),
      source: "JPEG",
      recipe,
    });
  } finally {
    bitmap.close();
  }
};
