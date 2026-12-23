import { makeCanvas, shrinkInSteps } from "../_kit/canvas";
import { encodePicture } from "../_kit/encode";
import type { Made } from "../_kit/make";
import { decodePicture } from "../_kit/open";
import type { Rect, Size } from "../_kit/size-plan";
import { planSheet, type Paper } from "./sheet-plan";

/** Dots per inch that photo printers work with. */
export const SHEET_DPI = 300;

/** Prints one photo several times onto a sheet of paper, with thin lines to cut along. */
export const makeSheet = async ({
  file,
  page,
  crop,
  photo,
  paper,
  copies,
}: {
  file: Blob;
  page?: number;
  crop: Rect;
  /** Size of one photo in millimeters. */
  photo: Size;
  paper: Paper;
  copies?: number;
}): Promise<Made & { count: number }> => {
  const { bitmap } = await decodePicture(file, page);
  try {
    const plan = planSheet(photo, paper, copies);
    /** Turns millimeters into dots. */
    const dots = (length: number) => Math.round((length / 25.4) * SHEET_DPI);
    const sheet = {
      width: dots(plan.paper.width),
      height: dots(plan.paper.height),
    };
    const { context } = makeCanvas(sheet);
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, sheet.width, sheet.height);
    const [width, height] = [dots(photo.width), dots(photo.height)];
    const source = shrinkInSteps(bitmap, width / crop.width);
    const scale = source.width / bitmap.width;
    context.strokeStyle = "#b4b4b4";
    context.lineWidth = 1;
    for (const place of plan.places) {
      const [x, y] = [dots(place.x), dots(place.y)];
      context.drawImage(
        source,
        crop.x * scale,
        crop.y * scale,
        crop.width * scale,
        crop.height * scale,
        x,
        y,
        width,
        height,
      );
      // The line lies outside, so that cutting along it gives the exact size.
      context.strokeRect(x - 0.5, y - 0.5, width + 1, height + 1);
    }
    const image = context.getImageData(0, 0, sheet.width, sheet.height);
    return {
      data: await encodePicture(image, "jpg", 95, SHEET_DPI),
      ...sheet,
      format: "jpg",
      quality: 95,
      kept: false,
      padded: false,
      count: plan.places.length,
    };
  } finally {
    bitmap.close();
  }
};
