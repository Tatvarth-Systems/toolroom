import { runJob } from "../_kit/run-job";

/** Usual longest side of a logo. Larger ones would only make the work slower. */
const LONGEST = 900;

/** Reads a logo and packs it into a data: address, with its see-through parts. */
export const readLogo = async (
  file: File,
  longest = LONGEST,
): Promise<string> => {
  const bitmap = await createImageBitmap(file).catch(() =>
    // The worker can also read HEIC and TIFF, and says what is wrong with a file.
    runJob("open", { file }),
  );
  try {
    const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d")!;
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    // WebP is much smaller for photos, PNG for flat drawings. Safari gives a PNG for both.
    return [
      canvas.toDataURL("image/png"),
      canvas.toDataURL("image/webp", 0.95),
    ].reduce((a, b) => (b.length < a.length ? b : a));
  } finally {
    bitmap.close();
  }
};
